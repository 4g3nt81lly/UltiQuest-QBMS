import { StatusCodes } from 'http-status-codes';
import mongoose from 'mongoose';
import { InternalServerError, NotFoundError } from '~/errors/api';
import { InvalidRequestError } from '~/errors/rest';
import { verifyCourseId } from '~/middleware/course';
import type { IQuestion } from '~/schemas/question/Question';
import Question from '~/schemas/question/Question';
import type { RouterRequestHandler } from '~/types/rest';

const handleDeleteQuestion: RouterRequestHandler<
	IQuestion,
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
	const { course: courseId } = question;
	await verifyCourseId(courseId, response);

	try {
		await question.deleteOne();
	} catch (error) {
		throw new InternalServerError();
	}

	// TODO: Also delete question files from PL course

	response.status(StatusCodes.OK);
	return question.toData();
};

export default handleDeleteQuestion;
