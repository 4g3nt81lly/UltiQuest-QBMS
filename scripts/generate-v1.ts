import axios from 'axios';
import fs from 'fs-extra';
import { dirname, resolve } from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const questionsDestination = resolve(
	__dirname,
	'../pl-ultiquest-qbms/questions'
);

const inputInterface = readline.createInterface({
	input: process.stdin,
	output: process.stdout,
});

async function input(prompt: string) {
	return new Promise<string>((resolve) => {
		inputInterface.question(prompt, resolve);
	});
}

type JobStatusInfo = {
	id: string;
	status: string;
	token: string;
};

type JobSequenceResultsData = {
	jobSequenceId: string;
	token: string;
	jobCount: number;
	jobs: JobStatusInfo[];
};

type QuestionEntry = {
	id: string;
	qid: string;
	title: string;
	sync_errors: string | null;
	sync_warnings: string;
	grading_method: 'Internal' | 'External';
	external_grading_image: string | null;
	display_type: 'v1' | 'v2' | 'v3';
	open_issue_count: number;
	topic: PLTaggable;
	tags: PLTaggable[];
	share_publicly: boolean;
	share_source_publicly: boolean;
	sharing_sets: any;
	assessments: any;
};

type PLTaggable = {
	color: string;
	course_id: string;
	description: string;
	id: string;
	implicit: boolean;
	json_comment: string | null;
	name: string;
	number: number;
};

async function loadFromDisk(prairieLearnBaseURI: string) {
	console.log('Request PL for a load from disk...');
	const response = await axios.get(
		`${prairieLearnBaseURI}/pl/course/1/loadFromDisk`
	);
	const { jobSequenceId } = getLoadStatus(response.data);
	console.log(`Load from disk job sequence #${jobSequenceId} started...`);

	const maxAttempts = 10;
	const pollLoadStatus = async (currentAttempt: number = 1) => {
		return new Promise<void>((resolve, reject) => {
			if (currentAttempt > maxAttempts) {
				return reject(`Failed to fetch load status (${maxAttempts}).`);
			}
			console.log(
				`Polling for job sequence status (${currentAttempt}/${maxAttempts})...`
			);
			axios
				.get(`${prairieLearnBaseURI}/pl/course/1/jobSequence/${jobSequenceId}`)
				.then((response) => {
					const { status } = getLoadStatus(response.data);
					if (status) {
						resolve();
					} else {
						setTimeout(
							() =>
								pollLoadStatus(currentAttempt + 1)
									.then(resolve)
									.catch(reject),
							1000
						);
					}
				})
				.catch(reject);
		});
	};

	return pollLoadStatus();
}

function getLoadStatus(html: string) {
	const loadFromDisk_$ = cheerio.load(html);
	// Get job-sequence-results-data as Base64 string
	const jobSequenceResultsDataRaw = loadFromDisk_$(
		'#job-sequence-results-data'
	).html();
	if (jobSequenceResultsDataRaw === null) {
		throw `Cannot find job sequence results data from HTML: ${loadFromDisk_$.html()}`;
	}
	// Convert Base64 string to stringified JSON and then to JS object
	const jobSequenceResultsData: JobSequenceResultsData = JSON.parse(
		Buffer.from(jobSequenceResultsDataRaw, 'base64').toString('utf8')
	);
	if (
		jobSequenceResultsData.jobCount !== 1 ||
		jobSequenceResultsData.jobs.length !== 1
	) {
		throw `Expected 1 job but found ${jobSequenceResultsData.jobCount}/${jobSequenceResultsData.jobs.length}.`;
	}
	return {
		jobSequenceId: jobSequenceResultsData.jobSequenceId,
		status: jobSequenceResultsData.jobs.every(
			(job) => job.status === 'Success'
		),
	};
}

function isValidQuestion(
	question: QuestionEntry,
	allowsWorkspaceQuestions: boolean
) {
	if (question.sync_errors !== null) {
		return false;
	}
	try {
		const infoJSONPath = resolve(
			questionsDestination,
			question.qid,
			'info.json'
		);
		if (!fs.existsSync(infoJSONPath)) {
			return false;
		}
		// Dynamically load JSON file and check for workspaceOptions key
		const jsonString = fs.readFileSync(infoJSONPath).toString('utf8');
		const jsonObject = JSON.parse(jsonString);

		return allowsWorkspaceQuestions || !jsonObject.workspaceOptions;
	} catch (error) {
		return false;
	}
}

async function getQuestionHTML(
	{ id, qid, title }: QuestionEntry,
	prairieLearnBaseURI: string
) {
	try {
		const { data: questionPreviewHTML } = await axios.get(
			`${prairieLearnBaseURI}/pl/course/1/question/${id}/preview`
		);
		const questionPreview_$ = cheerio.load(questionPreviewHTML);
		const questionBody = questionPreview_$(
            'div.question-block > div.question-body'
		).html();
		if (questionBody === null) {
            throw 'Rendered question body not found.';
		}
        console.log(`Fetched question HTML #${id} @ ${qid}: ${title}`);
		return questionBody;
	} catch (error) {
		console.error(`Failed to get HTML for question #${id} @ ${qid}: ${title}`);
		throw error;
	}
}

async function main() {
	const questionsSourceInput = (await input('Path to /questions: ')).trim();

	copyQuestions: {
		if (questionsSourceInput.length === 0) {
			// No questions source specified, skipping copy phase
			console.log('Skipping copy questions...');
			break copyQuestions;
		}
		const questionsSource = resolve(questionsSourceInput);

		if (!fs.existsSync(questionsSource)) {
			throw `File "${questionsSource}" does not exist.`;
		}
		const fileStats = await fs.lstat(questionsSource);
		if (!fileStats.isDirectory()) {
			throw 'Not a directory.';
		}

		// Remove pl-ultiquest-qbms/questions directory
		console.log('Removing existing questions...');
		await fs.remove(questionsDestination);

		console.log('Copying questions to destination...');
		// Copy target questions directory to destination
		await fs.copy(questionsSource, questionsDestination);
	}

	// Request PL to load from disk
	let prairieLearnBaseURI = (await input('PL Base URI: ')).trim();
	if (prairieLearnBaseURI.length === 0) {
		prairieLearnBaseURI = 'http://localhost:3000';
	}
	await loadFromDisk(prairieLearnBaseURI);
	console.log('PL successfully loaded from disk with new questions.');

	// Questions should be ready, get question list
	const { data: questionListHTML } = await axios.get(
		`${prairieLearnBaseURI}/pl/course/1/course_admin/questions`
	);
	const questionList_$ = cheerio.load(questionListHTML);
	const questionList = questionList_$('#questionsTable')?.data('data') as
		| QuestionEntry[]
		| undefined;
	if (!Array.isArray(questionList)) {
		throw 'Question list data invalid or not found.';
	}
	console.log(`Found ${questionList.length} in total, fetching questions...`);

	// prettier-ignore
	const allowsWorkspaceQuestions = (
		await input('Skip Workspace questions? y/(n) ')
	).trim().toLowerCase() !== 'y';

	const questions: QuestionEntry[] = [];
	const questionTextPromises: Promise<string>[] = [];
	for (const question of questionList) {
		if (isValidQuestion(question, allowsWorkspaceQuestions)) {
			questions.push(question);
			questionTextPromises.push(getQuestionHTML(question, prairieLearnBaseURI));
		} else {
			console.log(
				`Skipping question #${question.id} @ ${question.qid}: ${question.title}`
			);
		}
	}
	const questionHTMLResults = (await Promise.allSettled(questionTextPromises))
		.filter((value) => {
			if (value.status === 'rejected') {
				console.error(
					'Failed to get question HTML:',
					value.reason,
					'| Skipping...'
				);
			}
			return value.status === 'fulfilled';
		})
		.map(({ value }, index) => {
			const question = questions[index];
			return {
				qid: question.qid,
				title: question.title,
				topic: question.topic?.name ?? null,
				tags: question.tags?.map((tag) => tag.name) ?? [],
				html: value,
			};
		});

	// Prompt for destination to save dataset

	console.log('Question fetch complete. Generating dataset...');
	const datasetOutputFile = resolve(
		(await input('Dataset output directory: ')).trim(),
		'dataset.json'
	);
	// Skip validation for now, simply write to destination

	await fs.writeJson(datasetOutputFile, questionHTMLResults);

	console.log(`Dataset saved as ${datasetOutputFile}.`);
}

main()
	.catch((error) => {
		if (error instanceof Error) {
			error = error.message;
		}
		console.error(error);
	})
	.finally(() => inputInterface.close());
