import { StatusCodes } from 'http-status-codes';
import mongoose from 'mongoose';
import { InternalServerError } from '~/errors/api';
import { InvalidRequestError } from '~/errors/rest';
import type { IUser } from '~/schemas/user/User';
import User from '~/schemas/user/User';
import type { AuthUserInfo } from '~/types/auth';
import type { RouterRequestHandler } from '~/types/rest';

const handleGetUser: RouterRequestHandler<IUser> = async (request, response) => {
	const { id: userId }: AuthUserInfo = response.locals.user;
	let user;
	try {
		user = await User.findById(userId).populate('courses');
	} catch (error) {
		if (error instanceof mongoose.Error.CastError) {
			throw new InvalidRequestError('Invalid user credentials.');
		}
		throw new InternalServerError();
	}
	if (user === null) {
		throw new InvalidRequestError('Invalid user credentials.');
	}
	try {
		response.status(StatusCodes.OK);
		return user.toData();
	} catch (error) {
		console.error(error);
		throw new InternalServerError();
	}
};

export default handleGetUser;
