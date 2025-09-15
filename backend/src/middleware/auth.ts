import type { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { InvalidRequestError, UnauthorizedRequestError } from '~/errors/rest';
import { InternalServerError } from '~/errors/server';
import User from '~/schemas/user/User';
import { ACCESS_TOKEN_SECRET } from '~/shared/Environment';
import Patterns from '~/shared/Patterns';
import type { AuthUserInfo } from '~/types/auth';
import type { RouterMiddleware } from '~/types/rest';

export function getAuthenticationPayload(
	request: Request
): AuthUserInfo & { token: string } {
	const accessTokenMatch = request.headers.authorization?.match(
		Patterns.AUTHORIZATION_HEADER
	);
	if (accessTokenMatch === undefined) {
		throw new InvalidRequestError('Missing user credentials.');
	}
	if (accessTokenMatch === null) {
		throw new InvalidRequestError('Invalid authorization header.');
	}
	const { token } = accessTokenMatch.groups!;
	const decodedPayload = jwt.verify(token, ACCESS_TOKEN_SECRET);
	if (
		typeof decodedPayload === 'string' ||
		typeof decodedPayload.id !== 'string' ||
		typeof decodedPayload.username !== 'string'
	) {
		throw new UnauthorizedRequestError('Invalid user credentials.');
	}
	const { id, username } = decodedPayload;
	return { id, username, token };
}

export async function authenticateUser(
	payload: ReturnType<typeof getAuthenticationPayload>,
	response: Response
) {
	const { id, username, token } = payload;
	let userExists = null;
	try {
		userExists = await User.exists({ _id: id, name: username });
	} catch (error: any) {
		console.error(`Failed to verify user: ${error.message}`);
		throw new InternalServerError();
	}
	if (userExists === null) {
		throw new UnauthorizedRequestError();
	}
	// Pass user info downstream using locals
	response.locals.user = <AuthUserInfo>{ id, username };
}

export const authenticateRequest: RouterMiddleware = (request, response) => {
	const payload = getAuthenticationPayload(request);
	return authenticateUser(payload, response);
};
