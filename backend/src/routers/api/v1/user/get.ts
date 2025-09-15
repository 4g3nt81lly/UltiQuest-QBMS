import mongoose from 'mongoose';
import { InvalidRequestError } from '~/errors/rest';
import { InternalServerError } from '~/errors/server';
import type { IUser } from '~/schemas/user/User';
import User from '~/schemas/user/User';
import type { AuthUserInfo } from '~/types/auth';
import type { RouterRequestHandler } from '~/types/rest';

const handleGetUser: RouterRequestHandler<Promise<IUser>> = async (request, response) => {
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
		return user.toData();
	} catch {
		throw new InternalServerError();
	}
};

export default handleGetUser;
