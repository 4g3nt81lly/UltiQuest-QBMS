import { StatusCodes } from 'http-status-codes';
import { validate } from 'jsonschema';
import { NoOperationError } from '~/errors/api';
import { InvalidRequestError } from '~/errors/rest';
import { QuestionSourceType } from '~/schemas/question/Question';
import questionImportSchema from '~/schemas/question/question-import-query.schema.json';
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
	if (count === 0) {
		throw new NoOperationError('No valid questions to import.');
	}
	response.status(StatusCodes.CREATED);
	return { message: `Successfully imported ${count} PrairieLearn questions.` };
};

export default handleImportQuestions;
