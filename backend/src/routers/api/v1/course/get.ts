import { StatusCodes } from 'http-status-codes';
import { validate } from 'jsonschema';
import mongoose, { type PopulateOptions } from 'mongoose';
import { InternalServerError, NotFoundError } from '~/errors/api';
import { InvalidRequestError } from '~/errors/rest';
import { QQueryUtility } from '~/models/query/QQueryUtility';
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

	const populateOptions: (PopulateOptions | string)[] = [];
	if (fetchUsers) {
		populateOptions.push('users');
	}
	if (fetchQuestions) {
		let questionsQuery;
		try {
			questionsQuery = fetchQuestions.query
				? QQueryUtility.parse(fetchQuestions.query).query
				: {};
		} catch (error) {
			console.error('Failed to parse questions query:', JSON.stringify(fetchQuestions));
			throw new InternalServerError(
				'Questions query validation passed but parsing failed.'
			);
		}
		populateOptions.push({
			path: 'questions',
			match: questionsQuery,
			select: fetchQuestions.select,
			perDocumentLimit: fetchQuestions.limit,
		});
	}

	const { courseId } = request.params;
	const { id: userId }: AuthUserInfo = response.locals.user;
	let course;
	try {
		// prettier-ignore
		course = await Course.findOne({ _id: courseId, users: userId })
            .populate(populateOptions);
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
