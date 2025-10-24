import { StatusCodes } from 'http-status-codes';
import { validate } from 'jsonschema';
import mongoose from 'mongoose';
import { InternalServerError, NotFoundError } from '~/errors/api';
import { InvalidRequestError } from '~/errors/rest';
import type { ICourse } from '~/schemas/course/Course';
import Course from '~/schemas/course/Course';
import type { ICourseTagTreeNode } from '~/schemas/course/CourseTagTree';
import type { GetCoursePayload } from '~/schemas/course/get-course.schema';
import getCoursePayloadSchema from '~/schemas/course/get-course.schema';
import type { AuthUserInfo } from '~/types/auth';
import type { RouterRequestHandler } from '~/types/rest';
import type { Optional } from '~/types/utility';

const handleGetCourse: RouterRequestHandler<
	ICourse,
	{ courseId: string },
	{},
	{ query: string }
> = async (request, response) => {
	const { query } = request.query;
	if (typeof query !== 'string') {
		throw new InvalidRequestError('Invalid query parameter.');
	}
	let queryObject: GetCoursePayload;
	try {
		queryObject = JSON.parse(query);
	} catch {
		throw new InvalidRequestError('Invalid query format.');
	}
	const { valid: validPayload } = validate(queryObject, getCoursePayloadSchema);
	if (!validPayload) {
		throw new InvalidRequestError('Invalid query payload.');
	}

	const {
		users: fetchUsers,
		questions: fetchQuestions,
		tagTree: fetchTagTree,
	} = queryObject;

	const populateKeys: string[] = [];
	if (fetchUsers) {
		populateKeys.push('users');
	}
	if (fetchQuestions) {
		populateKeys.push('questions');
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

	let tagTree: Optional<ICourseTagTreeNode>;
	if (fetchTagTree) {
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
