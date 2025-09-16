import { StatusCodes } from 'http-status-codes';
import { validate } from 'jsonschema';
import mongoose from 'mongoose';
import { InternalServerError } from '~/errors/api';
import { InvalidRequestError } from '~/errors/rest';
import Course from '~/schemas/course/Course';
import createCoursePayloadSchema from '~/schemas/course/course.schema.json';
import type { ITimestamped } from '~/schemas/SchemaTypes';
import type { AuthUserInfo } from '~/types/auth';
import type { RouterRequestHandler } from '~/types/rest';

type CreateCourseRequestPayload = {
	name: string;
	description?: string;
};

type NewCourseResponsePayload = {
	id: string;
	name: string;
	description: string;
} & ITimestamped;

const handleCreateCourse: RouterRequestHandler<
	Promise<NewCourseResponsePayload>,
	{},
	CreateCourseRequestPayload
> = async (request, response) => {
	const { valid } = validate(request.body ?? {}, createCoursePayloadSchema);
	if (!valid) {
		throw new InvalidRequestError('Invalid course request payload.');
	}
	const { id: userId }: AuthUserInfo = response.locals.user;
	let newCourse;
	try {
		newCourse = await Course.create({
			...request.body,
			users: [userId],
		});
	} catch (error) {
		if (error instanceof mongoose.Error.ValidationError) {
			throw new InvalidRequestError(error.message);
		}
		throw new InternalServerError();
	}
	response.status(StatusCodes.CREATED);
	return {
		id: newCourse._id.toHexString(),
		name: newCourse.name,
		description: newCourse.description,
		createdAt: newCourse.createdAt,
		updatedAt: newCourse.updatedAt,
	};
};

export default handleCreateCourse;
