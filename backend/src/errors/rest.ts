import { APIError } from './api';

export class RESTClientError extends APIError {}

export class RESTServerError extends APIError {}

export class UnauthorizedRequestError extends RESTClientError {
	public constructor(message?: string) {
		super(message ?? 'Unauthorized request.');
	}
}

export class RequestForbidden extends RESTClientError {
	public constructor(message?: string) {
		super(message ?? 'Forbidden.');
	}
}

export class InvalidRequestError extends RESTClientError {
	public constructor(message?: string) {
		super(message ?? 'Invalid request.');
	}
}

export class RequestTimeoutError extends RESTServerError {
	timeout: string;

	public constructor(timeout: string, message?: string) {
		super(message?.replace('{TIMEOUT}', timeout) ?? `Request timed out (${timeout}).`);
		this.timeout = timeout;
	}
}

export class MethodNotAllowedError extends RESTClientError {
	public constructor(message?: string) {
		super(message ?? 'Method not allowed.');
	}
}
