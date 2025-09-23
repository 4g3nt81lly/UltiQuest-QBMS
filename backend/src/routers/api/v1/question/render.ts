import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import mongoose from 'mongoose';
import { InternalServerError, NotFoundError } from '~/errors/api';
import { InvalidRequestError } from '~/errors/rest';
import Question, {
	QuestionSourceType,
	type IQuestionSchema,
} from '~/schemas/question/Question';
import type { RouterRequestHandler } from '~/types/rest';
import handleRenderPLQuestion from './render/renderPLQuestion';

export type QuestionRenderHandler = (
	question: IQuestionSchema,
	request: Request,
	response: Response
) => string | Promise<string>;

const renderHandlers: Record<QuestionSourceType, QuestionRenderHandler> = {
	[QuestionSourceType.PRAIRIELEARN]: handleRenderPLQuestion,
};

const handleRenderQuestion: RouterRequestHandler<string, { questionId: string }> = async (
	request,
	response
) => {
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
	const renderHandler = renderHandlers[question.source];
	try {
		let result = renderHandler(question, request, response);
		if (result instanceof Promise) {
			result = await result;
		}
		response.status(StatusCodes.OK);
		return result;
	} catch (error) {
		console.error('Failed to render question:', error);
		throw new InternalServerError();
	}
};

export default handleRenderQuestion;
