import { InternalServerError } from '~/errors/api';
import type { IQuestionSchema } from '~/schemas/question/Question';
import getRenderedContent from '../../course/import/prairielearn/renderedContent';

export default async function handleRenderPLQuestion(question: IQuestionSchema) {
	let renderId: string;
	try {
		renderId = JSON.parse(question.metadata)?.renderId;
	} catch {
		console.error('Broken question metadata:', question.metadata);
		throw new InternalServerError();
	}
	if (typeof renderId !== 'string') {
		console.error('Invalid renderId metadata, got:', renderId);
		throw new InternalServerError();
	}
	try {
		return await getRenderedContent(renderId);
	} catch (error) {
		console.error('Failed to get rendered HTML:', error);
		throw new InternalServerError();
	}
}
