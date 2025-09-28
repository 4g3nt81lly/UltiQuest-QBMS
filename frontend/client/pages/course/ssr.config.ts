import {
	assertAPIResponseError,
	redirectToLoginIfUnauthorized,
} from '@server/helpers';
import type { PageRenderConfig } from '@server/types';
import type { ICourse } from '@shared/types/model/Course';
import { StatusCodes } from 'http-status-codes';

export default {
	path: '/course/:courseId',
	async handler({ request, response, renderer }) {
		const { courseId } = request.params;
		let course: ICourse;
		try {
			course = await this.backendAPI(request).get<ICourse>(
				`/course/${courseId}`,
				{ expectedStatusCodes: [StatusCodes.OK] }
			);
		} catch (error: any) {
			assertAPIResponseError(error, this.entry);
			if (redirectToLoginIfUnauthorized(error, response)) {
				return true;
			}
			if (error.status === StatusCodes.NOT_FOUND) {
				return this.send404Page(response, error.message);
			}
			throw error;
		}

		const { body, preloadScript } = this.entry.render.renderCoursePage({
			course,
		});
		renderer!.renderPreset({
			title: `Course - ${course.name}`,
			body,
			preloadScript,
		});
	},
} satisfies PageRenderConfig;
