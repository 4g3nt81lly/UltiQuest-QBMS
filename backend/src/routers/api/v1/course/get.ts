import { StatusCodes } from 'http-status-codes';
import { validate } from 'jsonschema';
import mongoose from 'mongoose';
import { InternalServerError, NotFoundError } from '~/errors/api';
import { InvalidRequestError } from '~/errors/rest';
import type { ICourse } from '~/schemas/course/Course';
import Course from '~/schemas/course/Course';
import getCourseQuerySchema from '~/schemas/course/get-course-query.schema.json';
import type { AuthUserInfo } from '~/types/auth';
import type { RouterRequestHandler } from '~/types/rest';
import { isPresent } from '~/utils/validation';

export type GetCourseQuery = {
	populate?: string | string[];
};

const handleGetCourse: RouterRequestHandler<
	ICourse,
	{ courseId: string },
	{},
	GetCourseQuery
> = async (request, response) => {
	// TODO: Add support for more sophisticated queries
	const { valid: validQuery } = validate(request.query, getCourseQuerySchema);
	if (!validQuery) {
		throw new InvalidRequestError('Invalid query parameters.');
	}
	const query = request.query;
	let populateKeys: string[] = [];
	if (isPresent(query.populate)) {
		populateKeys = Array.isArray(query.populate) ? query.populate : [query.populate];
	}
	const { courseId } = request.params;
	const { id: userId }: AuthUserInfo = response.locals.user;
	let course;
	try {
		// prettier-ignore
		course = await Course.findOne({ _id: courseId, users: userId })
            .populate(populateKeys);
	} catch (error) {
		if (error instanceof mongoose.Error.CastError) {
			throw new NotFoundError('Invalid course ID.');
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
