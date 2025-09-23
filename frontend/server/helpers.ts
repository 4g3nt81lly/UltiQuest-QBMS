import type { APIResponseError } from '@shared/errors/rest';
import { StatusCodes } from 'http-status-codes';
import type { RequestHandlerAPI } from './types';

export function renderErrorPage(
	api: RequestHandlerAPI,
	title: string,
	error: string,
	message: string,
	status: StatusCodes = StatusCodes.INTERNAL_SERVER_ERROR
) {
	api.setPage('error');
	const { body, preloadScript } = api.entry.render.renderErrorPage({
		info: { title: error, message },
	});
	api.renderer!.renderPreset({
		title,
		body,
		preloadScript,
	});
	api.status = status;
}

export function render404Page(api: RequestHandlerAPI, message?: string) {
	renderErrorPage(
		api,
		'UltiQuest - 404',
		'404 Not Found',
		message ?? 'The page you are looking for does not exist.',
		StatusCodes.NOT_FOUND
	);
}

export function assertAPIResponseError(
	error: any,
	api: RequestHandlerAPI
): error is APIResponseError {
	const assert = error instanceof api.entry.error.APIResponseError;
	if (!assert) {
		throw error;
	}
	return assert;
}

export function redirectToLoginIfUnauthorized(
	error: APIResponseError,
	api: RequestHandlerAPI
) {
	if (
		[StatusCodes.UNAUTHORIZED, StatusCodes.FORBIDDEN].includes(error.status)
	) {
		api.response.redirect('/login');
		return true;
	}
	return false;
}
