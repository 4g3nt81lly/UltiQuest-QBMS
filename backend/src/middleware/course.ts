import type { Response } from 'express';
import type mongoose from 'mongoose';
import { UnauthorizedRequestError } from '~/errors/rest';
import { InternalServerError } from '~/errors/server';
import Course from '~/schemas/course/Course';
import type { AuthUserInfo } from '~/types/auth';

export async function validateCourseId(
	courseId: string | mongoose.Types.ObjectId,
	response: Response
) {
	const { id: userId }: AuthUserInfo = response.locals.user;
	let course;
	try {
		course = await Course.findOne({ _id: courseId, users: userId });
	} catch (error) {
		throw new InternalServerError();
	}
	if (course === null) {
		throw new UnauthorizedRequestError();
	}
	response.locals.course = course;
}
