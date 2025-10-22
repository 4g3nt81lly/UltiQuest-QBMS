import { StatusCodes } from 'http-status-codes';
import type { Document } from 'mongoose';
import { InternalServerError } from '~/errors/api';
import type {
	IQuestion,
	IQuestionSchema,
	IQuestionSchemaMethods,
} from '~/schemas/question/Question';
import type { RouterRequestHandler } from '~/types/rest';

const handleGetQuestion: RouterRequestHandler<
	IQuestion,
	{ questionId: string },
	any,
	any,
	any,
	{
		question: Document<unknown, {}, IQuestionSchema, {}> &
			IQuestionSchema &
			IQuestionSchemaMethods;
	}
> = async (request, response) => {
	const question = response.locals.question;
	try {
		await question.populate('treeTags');

		response.status(StatusCodes.OK);
		return question.toData();
	} catch {
		throw new InternalServerError();
	}
};

export default handleGetQuestion;
