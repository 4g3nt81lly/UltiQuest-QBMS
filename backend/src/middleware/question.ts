import mongoose from 'mongoose';
import { InternalServerError, NotFoundError } from '~/errors/api';
import { InvalidRequestError, UnauthorizedRequestError } from '~/errors/rest';
import Course from '~/schemas/course/Course';
import Question, { type IQuestionSchema } from '~/schemas/question/Question';
import type { AuthUserInfo } from '~/types/auth';
import type { RouterMiddleware } from '~/types/rest';

export const verifyQuestion: RouterMiddleware<
	void,
	{ questionId: string },
	any,
	any,
	any,
	{ user: AuthUserInfo; question: IQuestionSchema }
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
	response.locals.question = question;
};
