import { StatusCodes } from 'http-status-codes';
import { validate } from 'jsonschema';
import mongoose from 'mongoose';
import { InternalServerError } from '~/errors/api';
import { InvalidRequestError } from '~/errors/rest';
import { verifyCourseId } from '~/middleware/course';
import type {
	IQuestion,
	QuestionContentType,
	QuestionSourceType,
} from '~/schemas/question/Question';
import Question from '~/schemas/question/Question';
import createQuestionPayloadSchema from '~/schemas/question/question.schema.json';
import type { RouterRequestHandler } from '~/types/rest';

type CreateQuestionRequestPayload = {
	course: string;
	title: string;
	description?: string;
	contentType?: QuestionContentType;
	content: string;
	source: QuestionSourceType;
	sourceTags?: string[];
};

const handleCreateQuestion: RouterRequestHandler<
	Promise<IQuestion>,
	{},
	CreateQuestionRequestPayload
> = async (request, response) => {
	const { valid } = validate(request.body ?? {}, createQuestionPayloadSchema);
	if (!valid) {
		throw new InvalidRequestError('Invalid question request payload.');
	}
	const { course: courseId } = request.body;
	await verifyCourseId(courseId, response);

	try {
		response.status(StatusCodes.CREATED);
		return (await Question.create(request.body)).toData();
	} catch (error) {
		if (error instanceof mongoose.Error.ValidationError) {
			throw new InvalidRequestError(error.message);
		}
		throw new InternalServerError();
	}
};

export default handleCreateQuestion;
