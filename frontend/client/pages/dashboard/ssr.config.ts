import type { DashboardPageUser } from '@client/stores/dashboard/types';
import {
	assertAPIResponseError,
	redirectToLoginIfUnauthorized,
} from '@server/helpers';
import type { PageRenderConfig } from '@server/types';
import { StatusCodes } from 'http-status-codes';

export default {
	path: '/dashboard',
	async handler({ server, request, response, processor, renderer }) {
		let user: DashboardPageUser;
		try {
			user = await server
				.backendAPI(request)
				.get<DashboardPageUser>('/user?populate=courses', {
					expectedStatusCodes: [StatusCodes.OK],
				});
		} catch (error: any) {
			assertAPIResponseError(error, this);
			if (redirectToLoginIfUnauthorized(error, response)) {
				return;
			}
			throw error;
		}
		const { body, preloadScript } = renderer.renderDashboardPage({
			courses: user.courses,
		});
		processor!.populatePreset({ body, preloadScript });
		this.sendPage();
	},
} satisfies PageRenderConfig;
