import {
	assertAPIResponseError,
	redirectToLoginIfUnauthorized,
} from '@server/helpers';
import type { PageRenderConfig } from '@server/types';
import type { ICourse } from '@shared/types/model/Course';
import { StatusCodes } from 'http-status-codes';

export default {
	path: '/course/:courseId/questions',
	async handler({ server, request, response, renderer, processor }) {
		const { courseId } = request.params;
		// TODO: Use GET /course/:courseId/questions endpoint instead
		// TODO: Handle more complicated search queries
		let course: ICourse;
		try {
			course = await server
				.backendAPI(request)
				.get<ICourse>(`/course/${courseId}?populate=questions`, {
					expectedStatusCodes: [StatusCodes.OK],
				});
		} catch (error: any) {
			assertAPIResponseError(error, this);
			if (error.status === StatusCodes.NOT_FOUND) {
				return server.send404Page(response, error.message);
			}
			if (redirectToLoginIfUnauthorized(error, response)) {
				return;
			}
			throw error;
		}

		const { body, preloadScript } = renderer.renderCourseQuestionsPage({
			course,
		});
		processor!.populatePreset({
			title: `Questions - ${course.name}`,
			body,
			preloadScript,
		});
		this.sendPage();
	},
} satisfies PageRenderConfig;
