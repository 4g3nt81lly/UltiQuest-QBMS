import {
	assertAPIResponseError,
	redirectToLoginIfUnauthorized,
	render404Page,
} from '@server/helpers';
import type { PageRenderConfig } from '@server/types';
import type { IQuestion } from '@shared/types/model/Question';
import { StatusCodes } from 'http-status-codes';

export default {
	id: 'question',
	path: '/question/:questionId', // TODO: question should routed @ course/:courseId/question/:questionId
	async handler(api) {
		const { questionId } = api.request.params;
		let question: IQuestion;
		try {
			question = await this.backendAPI(api.request).get<IQuestion>(
				`/question/${questionId}`,
				{ expectedStatusCodes: [StatusCodes.OK] }
			);
		} catch (error: any) {
			assertAPIResponseError(error, api);
			if (redirectToLoginIfUnauthorized(error, api)) {
				return true;
			}
			if (error.status === StatusCodes.NOT_FOUND) {
				return render404Page(api, error.message);
			}
			throw error;
		}
		const { body, preloadScript } = api.entry.render.renderQuestionPage({
			question,
		});
		api.renderer!.renderPreset({ title: question.title, body, preloadScript });
	},
} satisfies PageRenderConfig;
