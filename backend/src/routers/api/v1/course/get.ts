import { StatusCodes } from 'http-status-codes';
import { validate } from 'jsonschema';
import mongoose from 'mongoose';
import { InternalServerError, NotFoundError } from '~/errors/api';
import { InvalidRequestError } from '~/errors/rest';
import type { ICourse } from '~/schemas/course/Course';
import Course from '~/schemas/course/Course';
import type { ICourseTagTreeNode } from '~/schemas/course/CourseTagTree';
import getCourseQuerySchema from '~/schemas/course/get-course-query.schema.json';
import type { AuthUserInfo } from '~/types/auth';
import type { RouterRequestHandler } from '~/types/rest';
import type { Optional } from '~/types/utility';

export type GetCourseQuery = {
	users?: string;
	questions?: string;
	tree?: string;
};

const handleGetCourse: RouterRequestHandler<
	ICourse,
	{ courseId: string },
	{},
	GetCourseQuery
> = async (request, response) => {
	const { courseId } = request.params;
	const { id: userId }: AuthUserInfo = response.locals.user;

	// TODO: Add support for more sophisticated queries
	const { valid: validQuery } = validate(request.query, getCourseQuerySchema);
	if (!validQuery) {
		throw new InvalidRequestError('Invalid query parameters.');
	}
	const { tree: fetchTagTree, ...populate } = request.query;

	const { users: fetchUsers, questions: fetchQuestions } = populate;
	const populateKeys: string[] = [];
	if (typeof fetchUsers === 'string') {
		populateKeys.push('users');
	}
	if (typeof fetchQuestions === 'string') {
		populateKeys.push('questions');
	}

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

	let tagTree: Optional<ICourseTagTreeNode>;
	if (typeof fetchTagTree === 'string') {
		tagTree = await course.getTagTree();
	}

	try {
		response.status(StatusCodes.OK);
		return course.toData(tagTree);
	} catch {
		throw new InternalServerError();
	}
};

export default handleGetCourse;
