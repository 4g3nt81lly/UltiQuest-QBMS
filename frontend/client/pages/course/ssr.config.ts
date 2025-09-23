import {
	assertAPIResponseError,
	redirectToLoginIfUnauthorized,
	render404Page,
} from '@server/helpers';
import type { PageRenderConfig } from '@server/types';
import type { ICourse } from '@shared/types/model/Course';
import { StatusCodes } from 'http-status-codes';

export default {
	id: 'course',
	path: '/course/:courseId',
	async handler(api) {
		const { courseId } = api.request.params;
		let course: ICourse;
		try {
			course = await this.backendAPI(api.request).get<ICourse>(
				`/course/${courseId}`,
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

		const { body, preloadScript } = api.entry.render.renderCoursePage({
			course,
		});
		api.renderer!.renderPreset({
			title: `Course - ${course.name}`,
			body,
			preloadScript,
		});
	},
} satisfies PageRenderConfig;
