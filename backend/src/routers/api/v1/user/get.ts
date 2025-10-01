import { StatusCodes } from 'http-status-codes';
import { validate } from 'jsonschema';
import mongoose from 'mongoose';
import { InternalServerError } from '~/errors/api';
import { InvalidRequestError, RequestForbidden } from '~/errors/rest';
import getUserQuerySchema from '~/schemas/user/get-user-query.schema.json';
import type { IUser } from '~/schemas/user/User';
import User from '~/schemas/user/User';
import type { AuthUserInfo } from '~/types/auth';
import type { RouterRequestHandler } from '~/types/rest';
import { isPresent } from '~/utils/validation';

export type GetUserQuery = {
	exists?: string;
	populate?: string | string[];
};

const handleGetUser: RouterRequestHandler<IUser, {}, {}, GetUserQuery> = async (
	request,
	response
) => {
	const { valid: validQuery } = validate(request.query, getUserQuerySchema);
	if (!validQuery) {
		throw new InvalidRequestError('Invalid query parameters.');
	}
	const query = request.query;
	const existence = isPresent(query.exists);
	let populateKeys: string[] = [];
	if (typeof query.populate === 'string') {
		populateKeys = [query.populate];
	} else if (Array.isArray(query.populate)) {
		populateKeys = Array.from(new Set(query.populate));
	}

	const { id: userId }: AuthUserInfo = response.locals.user;

	let userQuery, user;
	try {
		if (existence) {
			userQuery = User.exists({ _id: userId });
		} else {
			userQuery = User.findById(userId).populate(populateKeys);
		}
		user = await userQuery.exec();
	} catch (error) {
		if (error instanceof mongoose.Error.CastError) {
			throw new RequestForbidden('Invalid user credentials.');
		}
		throw new InternalServerError();
	}
	if (user === null) {
		throw new RequestForbidden('Invalid user credentials.');
	}
	try {
		response.status(StatusCodes.OK);
		return existence ? { id: user._id.toHexString() } : (user as any).toData();
	} catch (error) {
		console.error(error);
		throw new InternalServerError();
	}
};

export default handleGetUser;
