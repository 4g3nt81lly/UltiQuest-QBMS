import { BaseAPIError } from './base';

export class APIResponseError extends BaseAPIError {
	readonly status: number;

	public constructor(status: number, message?: string, name?: string) {
		super(message, name);
		this.status = status;
	}
}

export class APIRequestError extends BaseAPIError {}

export class APIRequestCanceledError extends APIRequestError {}
