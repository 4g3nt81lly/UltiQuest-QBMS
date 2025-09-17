import { StatusCodes } from 'http-status-codes';
import { InvalidRequestError } from '~/errors/rest';
import { QuestionSourceType } from '~/schemas/question/Question';
import type { RouterRequestHandler } from '~/types/rest';
import handleImportPrairielearnQuestions from './import/handlePLQuestions';

const importHandlers: Record<
	QuestionSourceType,
	RouterRequestHandler<Promise<number>>
> = {
	[QuestionSourceType.PRAIRIELEARN]: handleImportPrairielearnQuestions,
};

const handleImportQuestions: RouterRequestHandler<
	Promise<{ message: string }>,
	{},
	any,
	{ source: `${QuestionSourceType}` }
> = (request, response) => {
	const { source } = request.query;
	const importHandler = importHandlers[source];
	if (importHandler) {
		return importHandler(request, response).then((count) => {
			let message: string;
			if (count === 0) {
				message = 'No valid questions to import.';
				response.status(StatusCodes.OK);
			} else {
				message = `Successfully imported ${count} PrairieLearn questions.`;
				response.status(StatusCodes.CREATED);
			}
			return { message };
		});
	}
	throw new InvalidRequestError('Missing or unknown question import source type.');
};

export default handleImportQuestions;
