import axios from 'axios';
import * as cheerio from 'cheerio';
import { validate } from 'jsonschema';
import { io } from 'socket.io-client';
import { InternalServerError } from '~/errors/api';
import { InvalidRequestError, RequestTimeoutError } from '~/errors/rest';
import loadFromDiskJobSequenceSchema from '~/schemas/prairielearn/pl-job-sequence.schema.json';
import Constants from '~/shared/Constants';
import { PRAIRIELEARN_URI } from '~/shared/Environment';
import type { PLSyncCoursesJobSequence } from './types';

export type PLLoadFromDiskOptions = {
	course?: boolean;
};

export default async function syncPLCourses({
	course = false,
}: PLLoadFromDiskOptions = {}) {
	const { data: loadFromDiskPageHTML } = await axios.get(
		new URL(`pl/${course ? 'course/1/' : ''}loadFromDisk`, PRAIRIELEARN_URI).href
	);
	if (typeof loadFromDiskPageHTML !== 'string') {
		throw new InternalServerError();
	}

	// Retrieve job sequence id, job id, and job token to join Socket.io server
	const {
		jobSequenceId,
		jobs: [{ id: jobId, token: jobToken }],
	} = getLoadFromDiskJobSequenceInfo(loadFromDiskPageHTML);

	// Do not connect before listeners are registered
	const socket = io(PRAIRIELEARN_URI, { autoConnect: false });

	return new Promise<void>((resolve, reject) => {
		// Do not wait longer than some fixed time for course/question load
		const timeoutId = setTimeout(() => {
			reject(new RequestTimeoutError(`${Constants.PL_SYNC_COURSES_TIMEOUT_SECONDS}s`));
		}, Constants.PL_SYNC_COURSES_TIMEOUT_SECONDS * 1000);

		// "update" event (emitted from the job room) signals a change in job status
		socket.once('update', () => {
			clearTimeout(timeoutId);
			// "update" event does not come with status payload
			pullLoadFromDiskStatus(jobSequenceId, course)
				.then((status) => handleDiskLoadStatus(status, resolve, reject))
				.catch((error) => {
					console.error('Failed to pull loadFromDisk status:', error);
					reject(new InternalServerError());
				});
		});
		// Emit joinJob to join job room
		socket.once('connect', () => {
			socket.emit(
				'joinJob',
				{ job_id: jobId, token: jobToken },
				(message: {
					status: PLSyncCoursesJobSequence['jobs'][0]['status'];
					output: string;
				}) => {
					// Do nothing if acknowledgement returns "Running" status
					if (message.status !== 'Running') {
						clearTimeout(timeoutId);
						handleDiskLoadStatus(message.status, resolve, reject);
					}
				}
			);
		});
		socket.connect();
	}).finally(() => socket.disconnect()); // Gracefully disconnect socket
}

function getLoadFromDiskJobSequenceInfo(html: string) {
	const loadFromDiskPage_$ = cheerio.load(html);
	// Get job-sequence-results-data as Base64 string
	const jobSequenceRawInfo = loadFromDiskPage_$(
		'script#job-sequence-results-data'
	).html();
	// Decode Base64 payload to stringified JSON and then to JS object
	const jobSequenceInfo: PLSyncCoursesJobSequence = JSON.parse(
		Buffer.from(jobSequenceRawInfo!.trim(), 'base64').toString('utf-8')
	);
	validate(jobSequenceInfo, loadFromDiskJobSequenceSchema, { throwFirst: true });
	return jobSequenceInfo;
}

async function pullLoadFromDiskStatus(jobSequenceId: string, course: boolean = false) {
	const { data: loadStatusPageHTML } = await axios.get(
		new URL(
			`pl/${course ? 'course/1/' : ''}jobSequence/${jobSequenceId}`,
			PRAIRIELEARN_URI
		).href
	);
	const {
		jobs: [{ status }],
	} = getLoadFromDiskJobSequenceInfo(loadStatusPageHTML);
	return status;
}

function handleDiskLoadStatus(
	status: PLSyncCoursesJobSequence['jobs'][0]['status'],
	resolve: () => void,
	reject: (reason?: any) => void
) {
	if (status === 'Success') {
		resolve();
	} else if (status === 'Error') {
		reject(new InvalidRequestError('Failed to load question from zip archive.'));
	} else {
		reject(new InternalServerError('Something went wrong.'));
	}
}
