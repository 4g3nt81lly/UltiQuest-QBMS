import { StatusCodes } from 'http-status-codes';
import mongoose from 'mongoose';
import { InvalidRequestError } from '~/errors/rest';
import { InternalServerError, NotFoundError } from '~/errors/server';
import type { ICourse } from '~/schemas/course/Course';
import Course from '~/schemas/course/Course';
import type { AuthUserInfo } from '~/types/auth';
import type { RouterRequestHandler } from '~/types/rest';

const handleGetCourse: RouterRequestHandler<
	Promise<ICourse>,
	{ courseId: string }
> = async (request, response) => {
	const { courseId } = request.params;
	const { id: userId }: AuthUserInfo = response.locals.user;
	let course;
	try {
		// prettier-ignore
		course = await Course.findOne({ _id: courseId, users: userId })
            .populate(['users', 'questions']);
	} catch (error) {
		if (error instanceof mongoose.Error.CastError) {
			throw new InvalidRequestError('Invalid course ID.');
		}
		throw new InternalServerError();
	}
	if (course === null) {
		throw new NotFoundError(`No course with ID ${courseId} was found.`);
	}
	try {
		response.status(StatusCodes.OK);
		return course.toData();
	} catch {
		throw new InternalServerError();
	}
};

export default handleGetCourse;
