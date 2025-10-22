import type { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { InternalServerError, NotFoundError } from '~/errors/api';
import {
	InvalidRequestError,
	MethodNotAllowedError,
	UnauthorizedRequestError,
} from '~/errors/rest';
import type { ICourseTagTreeNodeSchema } from '~/schemas/course/CourseTagTree';
import type {
	IRouterEndpointError,
	IRouterEndpointResponse,
	RouterMiddleware,
	RouterRequestHandler,
} from '../types/rest';
import { isPlainObject } from './validation';

export function sendDataResponse(value: any, response: Response) {
	if (value === undefined) {
		response.end();
		return;
	}
	let endpointResponse: IRouterEndpointResponse<any> = {
		message: 'OK.',
		data: undefined,
	};
	if (isPlainObject(value)) {
		let { message = endpointResponse.message, data, ...extra } = value;
		if (data === undefined) {
			// Payload (return value) does not have a 'data' key
			data = extra;
			extra = {};
		}
		endpointResponse = { message, data, ...extra };
	} else {
		// Other serializable values (hopefully)
		endpointResponse.data = value;
	}
	response.json(endpointResponse).end();
}

const errorResponseStatus = {
	[InvalidRequestError.name]: StatusCodes.BAD_REQUEST,
	[UnauthorizedRequestError.name]: StatusCodes.UNAUTHORIZED,
	[NotFoundError.name]: StatusCodes.NOT_FOUND,
	[InternalServerError.name]: StatusCodes.INTERNAL_SERVER_ERROR,
	[MethodNotAllowedError.name]: StatusCodes.METHOD_NOT_ALLOWED,
};

export function sendErrorResponse(error: any, response: Response) {
	let endpointError: IRouterEndpointError;
	if (error instanceof Error) {
		const status = errorResponseStatus[error.constructor.name];
		if (status !== undefined) {
			response.status(status);
		}
		endpointError = {
			error: error.constructor.name,
			message: error.message,
		};
	} else {
		const { error: name, message } = error as any;
		endpointError = {
			error: name ?? 'UnknownError',
			message,
		};
	}
	response.json(endpointError).end();
}

export function wrapEndpointRequestHandler(handler: RouterRequestHandler) {
	return (request: Request, response: Response) => {
		try {
			const result = handler(request, response);
			if (result instanceof Promise) {
				result
					.then((value) => sendDataResponse(value, response))
					.catch((error) => sendErrorResponse(error, response));
			} else {
				sendDataResponse(result, response);
			}
		} catch (error) {
			sendErrorResponse(error, response);
		}
	};
}

export function wrapMiddleware(middleware: RouterMiddleware<any>) {
	return (request: Request, response: Response, next: NextFunction) => {
		try {
			const result = middleware(request, response);
			if (result instanceof Promise) {
				result
					.then((value) => {
						if (value !== undefined) {
							sendDataResponse(value, response);
						} else {
							next();
						}
					})
					.catch((error) => sendErrorResponse(error, response));
			} else if (result !== undefined) {
				sendDataResponse(result, response);
			} else {
				next();
			}
		} catch (error) {
			sendErrorResponse(error, response);
		}
	};
}

export function printRawTagTree(tagTree: ICourseTagTreeNodeSchema) {
	function print(node: ICourseTagTreeNodeSchema, level: number) {
		console.log('  '.repeat(level) + `- ${node.node.toHexString()}`);
		for (const childNode of node.children) {
			print(childNode, level + 1);
		}
	}
	print(tagTree, 0);
}
