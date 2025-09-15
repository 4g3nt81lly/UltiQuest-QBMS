import { StatusCodes } from 'http-status-codes';
import mongoose from 'mongoose';
import { InvalidRequestError, UnauthorizedRequestError } from '~/errors/rest';
import { InternalServerError, NotFoundError } from '~/errors/server';
import Course from '~/schemas/course/Course';
import type { IQuestion } from '~/schemas/question/Question';
import Question from '~/schemas/question/Question';
import type { AuthUserInfo } from '~/types/auth';
import type { RouterRequestHandler } from '~/types/rest';

const handleGetQuestion: RouterRequestHandler<
	Promise<IQuestion>,
	{ questionId: string }
> = async (request, response) => {
	const { questionId } = request.params;
	let question;
	try {
		question = await Question.findById(questionId);
	} catch (error) {
		if (error instanceof mongoose.Error.CastError) {
			throw new InvalidRequestError('Invalid question ID.');
		}
		throw new InternalServerError();
	}
	if (question === null) {
		throw new NotFoundError(`No question with ID ${questionId} was found.`);
	}
	const { id: userId }: AuthUserInfo = response.locals.user;
	const courseIsAuthorized = await Course.exists({ _id: question.course, users: userId });
	if (!courseIsAuthorized) {
		throw new UnauthorizedRequestError();
	}
	try {
		response.status(StatusCodes.OK);
		return question.toData();
	} catch {
		throw new InternalServerError();
	}
};

export default handleGetQuestion;
