import { StatusCodes } from 'http-status-codes';
import { validate } from 'jsonschema';
import { InvalidRequestError } from '~/errors/rest';
import { QuestionSourceType } from '~/schemas/question/Question';
import questionImportSchema from '~/schemas/question/question-import.schema.json';
import type { RouterRequestHandler } from '~/types/rest';
import handleImportPrairielearnQuestions from './import/handlePLQuestions';

// FIXME: Reimplement query parameter logic for question import

export type QuestionImportQuery = {
	source: `${QuestionSourceType}`;
	tag?: `${boolean}`;
};

export type ImportHandlerPayload = {
	count: number;
};

const importHandlers: Record<
	`${QuestionSourceType}`,
	RouterRequestHandler<ImportHandlerPayload, {}, any, QuestionImportQuery>
> = {
	[`${QuestionSourceType.PRAIRIELEARN}`]: handleImportPrairielearnQuestions,
};

const handleImportQuestions: RouterRequestHandler<
	{ message: string },
	{},
	any,
	QuestionImportQuery
> = async (request, response) => {
	const { valid: validQuery } = validate(request.query ?? {}, questionImportSchema);
	if (!validQuery) {
		throw new InvalidRequestError('Invalid query parameters.');
	}
	const { source } = request.query;
	const importHandler = importHandlers[source];
	let result = importHandler(request, response);
	if (result instanceof Promise) {
		result = await result;
	}
	const { count } = result;
	let message: string;
	if (count === 0) {
		message = 'No valid questions to import.';
		response.status(StatusCodes.OK);
	} else {
		message = `Successfully imported ${count} PrairieLearn questions.`;
		response.status(StatusCodes.CREATED);
	}
	return { message };
};

export default handleImportQuestions;
