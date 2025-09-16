import type { Response } from 'express';
import mongoose from 'mongoose';
import { InternalServerError } from '~/errors/api';
import { InvalidRequestError, UnauthorizedRequestError } from '~/errors/rest';
import Course from '~/schemas/course/Course';
import type { AuthUserInfo } from '~/types/auth';
import type { RouterMiddleware } from '~/types/rest';

export async function verifyCourseId(
	courseId: string | mongoose.Types.ObjectId,
	response: Response
) {
	const { id: userId }: AuthUserInfo = response.locals.user;
	let course;
	try {
		course = await Course.findOne({ _id: courseId, users: userId });
	} catch (error) {
		if (error instanceof mongoose.Error.CastError) {
			throw new InvalidRequestError('Invalid course ID.');
		}
		throw new InternalServerError();
	}
	if (course === null) {
		throw new UnauthorizedRequestError();
	}
	response.locals.course = course;
}

export const verifyCourse: RouterMiddleware = (request, response) => {
	return verifyCourseId(request.params.courseId, response);
};
