import {
	assertAPIResponseError,
	redirectToLoginIfUnauthorized,
} from '@server/helpers';
import type { PageRenderConfig } from '@server/types';
import type { IQuestion } from '@shared/types/model/Question';
import { StatusCodes } from 'http-status-codes';

export default {
	path: '/question/:questionId', // TODO: question should route to course/:courseId/question/:questionId
	async handler({ server, request, response, renderer, processor }) {
		const { questionId } = request.params;
		let question: IQuestion;
		try {
			question = await server
				.backendAPI(request)
				.get<IQuestion>(`/question/${questionId}`, {
					expectedStatusCodes: [StatusCodes.OK],
				});
		} catch (error: any) {
			assertAPIResponseError(error, this);
			if (redirectToLoginIfUnauthorized(error, response)) {
				return;
			}
			if (error.status === StatusCodes.NOT_FOUND) {
				return server.send404Page(response, error.message);
			}
			throw error;
		}
		const { body, preloadScript } = renderer.renderQuestionPage({ question });
		processor!.populatePreset({ title: question.title, body, preloadScript });
		this.sendPage();
	},
} satisfies PageRenderConfig;
