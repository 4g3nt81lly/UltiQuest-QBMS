import { APIError } from './api';

export class RESTClientError extends APIError {}

export class RESTServerError extends APIError {}

export class UnauthorizedRequestError extends RESTClientError {
	public constructor(message?: string) {
		super(message ?? 'Unauthorized request.');
	}
}

export class InvalidRequestError extends RESTClientError {
	public constructor(message?: string) {
		super(message ?? 'Invalid request.');
	}
}

export class RequestTimeoutError extends RESTServerError {
	public constructor(timeout: string, message?: string) {
		super(message ?? `Request has timed out (${timeout}).`);
	}
}
