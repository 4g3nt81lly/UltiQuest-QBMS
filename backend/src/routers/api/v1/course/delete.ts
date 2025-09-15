import { StatusCodes } from 'http-status-codes';
import { InternalServerError, NotFoundError } from '~/errors/server';
import Course from '~/schemas/course/Course';
import type { AuthUserInfo } from '~/types/auth';
import type { RouterRequestHandler } from '~/types/rest';

const handleDeleteCourse: RouterRequestHandler<
	Promise<void>,
	{ courseId: string }
> = async (request, response) => {
	const { courseId } = request.params;
	const { id: userId }: AuthUserInfo = response.locals.user;
	let deletedCourse;
	try {
		deletedCourse = await Course.findOneAndDelete({
			_id: courseId,
			users: userId,
		});
	} catch {
		throw new InternalServerError();
	}
	if (deletedCourse === null) {
		throw new NotFoundError(`No course with ID ${courseId} was found.`);
	}
	response.status(StatusCodes.OK);
};

export default handleDeleteCourse;
