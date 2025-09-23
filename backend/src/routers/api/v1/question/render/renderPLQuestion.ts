import { InternalServerError } from '~/errors/api';
import type { IQuestionSchema } from '~/schemas/question/Question';
import getRenderedContent from '../../course/import/prairielearn/renderedContent';

export default async function handleRenderPLQuestion(question: IQuestionSchema) {
	let qid: string;
	try {
		qid = JSON.parse(question.metadata)?.qid;
	} catch {
		console.error('Broken question metadata:', question.metadata);
		throw new InternalServerError();
	}
	if (typeof qid !== 'string') {
		console.error('Invalid PL QID metadata, got:', qid);
		throw new InternalServerError();
	}
	try {
		return await getRenderedContent(qid);
	} catch (error) {
		console.error('Failed to get rendered HTML:', error);
		throw new InternalServerError();
	}
}
