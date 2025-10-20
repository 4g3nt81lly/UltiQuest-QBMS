import { StatusCodes } from 'http-status-codes';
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
	{ question: IQuestionSchema & IQuestionSchemaMethods }
> = async (request, response) => {
	try {
		response.status(StatusCodes.OK);
		return response.locals.question.toData();
	} catch {
		throw new InternalServerError();
	}
};

export default handleGetQuestion;
