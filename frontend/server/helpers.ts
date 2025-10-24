import type { APIResponseError } from '@shared/errors/rest';
import * as cheerio from 'cheerio';
import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { validate } from 'jsonschema';
import type { RequestHandlerAPI } from './types';

export async function timeAsync(callback: () => Promise<any>) {
	const startTime = performance.now();
	await callback();
	const endTime = performance.now();
	return endTime - startTime;
}

export function assertAPIResponseError(
	error: any,
	api: RequestHandlerAPI
): error is APIResponseError {
	if (!(error instanceof api.server.entry.error.APIResponseError)) {
		throw error;
	}
	return true;
}

export function redirectToLoginIfUnauthorized(
	error: APIResponseError,
	response: Response
) {
	if (
		[StatusCodes.UNAUTHORIZED, StatusCodes.FORBIDDEN].includes(error.status)
	) {
		response.redirect('/login');
		return true;
	}
	return false;
}

export function getCoursePagesDefaultLayout(request: Request) {
	const fallbackLayout: [number, number] = [20, 80];
	const defaultLayoutCookie = request.cookies['course-page:resizable-layout'];
	let defaultLayout: [number, number];
	try {
		defaultLayout = JSON.parse(defaultLayoutCookie);
	} catch {
		return fallbackLayout;
	}
	const defaultLayoutSchema = {
		type: 'array',
		items: {
			type: 'number',
		},
		minItems: 2,
		maxItems: 2,
	};

	const { valid } = validate(defaultLayout, defaultLayoutSchema);
	return valid ? defaultLayout : fallbackLayout;
}

export function processPLQuestionPage(html: string) {
	const $ = cheerio.load(html);
	// Remove extraneous PrairieLearn app components
	const questionBodySelector = 'form.question-form div.question-body';
	const questionBody = $(questionBodySelector).prop('outerHTML');
	$('body').html(questionBody!);
	// Ensure open new links in new tab
	$('body a').prop('target', '_blank');
	$('head').prepend('<base target="_blank" />');
	return $.html();
}
