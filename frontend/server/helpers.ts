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
	const { body, preloadScript } = api.renderErrorPage({
		info: { title: error, message },
	});
	api.renderer.renderPreset({
		title,
		body,
		preloadScript,
	});
	api.status = status;
}
