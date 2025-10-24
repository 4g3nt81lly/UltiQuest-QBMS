import type { QuestionPageStates } from '@client/stores/question/store';
import {
	assertAPIResponseError,
	redirectToLoginIfUnauthorized,
} from '@server/helpers';
import type { PageRenderConfig } from '@server/types';
import { StatusCodes } from 'http-status-codes';

export default {
	path: '/course/:courseId/question/:questionId',
	async handler({ server, request, response, renderer, processor }) {
		const { courseId, questionId } = request.params;
		let state: QuestionPageStates;
		try {
			state = {
				course: await server.backendAPI(request).get(`/course/${courseId}`, {
					serializedQuery: {
						query: {
							tagTree: true,
						},
					},
					expectedStatusCodes: [StatusCodes.OK],
				}),
				question: await server
					.backendAPI(request)
					.get(`/question/${questionId}`, {
						expectedStatusCodes: [StatusCodes.OK],
					}),
			};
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
		const { body, preloadScript } = renderer.renderQuestionPage(state);
		processor!.populatePreset({
			title: state.question.title,
			body,
			preloadScript,
		});
		this.sendPage();
	},
} satisfies PageRenderConfig;
