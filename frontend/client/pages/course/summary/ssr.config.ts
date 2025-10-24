import {
	assertAPIResponseError,
	getCoursePagesDefaultLayout,
	redirectToLoginIfUnauthorized,
} from '@server/helpers';
import type { PageRenderConfig } from '@server/types';
import type { ICourse } from '@shared/types/model/Course';
import { StatusCodes } from 'http-status-codes';

export default {
	path: '/course/:courseId/summary',
	async handler({ server, request, response, renderer, processor }) {
		const { courseId } = request.params;
		let course: ICourse;
		try {
			course = await server
				.backendAPI(request)
				.get<ICourse>(`/course/${courseId}`, {
					serializedQuery: {
						query: {
							users: true,
							questions: {},
							tagTree: true,
						},
					},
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

		const { body, preloadScript } = renderer.renderCourseSummaryPage({
			course,
			defaultLayout: getCoursePagesDefaultLayout(request),
		});
		processor!.populatePreset({
			title: `Summary - ${course.name}`,
			body,
			preloadScript,
		});
		this.sendPage();
	},
} satisfies PageRenderConfig;
