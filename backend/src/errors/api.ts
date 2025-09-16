import BaseError from './base';

export class APIError extends BaseError {
	public constructor(message?: string) {
		super(undefined, message);
	}
}
export class ResourceNotAvailableError extends APIError {
	public constructor(message?: string) {
		super(message ?? 'Requested resource not available.');
	}
}

export class NotFoundError extends APIError {
	public constructor(message?: string) {
		super(message ?? 'The resource cannot be found.');
	}
}

export class InternalServerError extends APIError {
	public constructor(message?: string) {
		super(message ?? 'An unexpected error occurred on the server.');
	}
}

export class NoOperationError extends APIError {}

export class UserCredentialError extends APIError {}

export class CredentialValidationError extends UserCredentialError {}
