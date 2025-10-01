import { StatusCodes } from 'http-status-codes';
import { validate } from 'jsonschema';
import mongoose from 'mongoose';
import { APIError, InternalServerError } from '~/errors/api';
import { InvalidRequestError } from '~/errors/rest';
import deleteQuestionsQuerySchema from '~/schemas/course/delete-questions-query.schema.json';
import Question from '~/schemas/question/Question';
import type { RouterRequestHandler } from '~/types/rest';

export type DeleteQuestionsQuery = {
	id: string | string[];
};

const handleDeleteQuestions: RouterRequestHandler<
	number,
	{ courseId: string },
	{},
	DeleteQuestionsQuery
> = async (request, response) => {
	// TODO: Support more complicated queries
	const { valid: validQuery } = validate(request.query, deleteQuestionsQuerySchema);
	if (!validQuery) {
		throw new InvalidRequestError('Invalid query parameters.');
	}
	const query = request.query;
	const { courseId } = request.params;

	const questionIds = Array.isArray(query.id) ? query.id : [query.id];
	let result;
	try {
		result = await mongoose.connection.transaction(async function (session) {
			const result = await Question.deleteMany(
				{ _id: { $in: questionIds }, course: courseId },
				{ session }
			);
			if (!result.acknowledged || result.deletedCount !== questionIds.length) {
				throw new InternalServerError();
			}
			return result;
		});
	} catch (error) {
		if (error instanceof APIError) {
			throw error;
		} else if (error instanceof mongoose.Error.CastError) {
			throw new InvalidRequestError('Invalid question ID(s).');
		}
		throw new InternalServerError();
	}
	response.status(StatusCodes.OK);
	return result.deletedCount;
};

export default handleDeleteQuestions;
