import type { DashboardPageUser } from '@client/stores/dashboard/types';
import {
	assertAPIResponseError,
	redirectToLoginIfUnauthorized,
} from '@server/helpers';
import type { PageRenderConfig } from '@server/types';
import { StatusCodes } from 'http-status-codes';

export default {
	id: 'dashboard',
	path: '/dashboard',
	async handler(api) {
		let user: DashboardPageUser;
		try {
			user = await this.backendAPI(api.request).get<DashboardPageUser>(
				'/user?populate=courses',
				{ expectedStatusCodes: [StatusCodes.OK] }
			);
		} catch (error: any) {
			assertAPIResponseError(error, api);
			if (redirectToLoginIfUnauthorized(error, api)) {
				return true;
			}
			throw error;
		}
		const { body, preloadScript } = api.entry.render.renderDashboardPage({
			courses: user.courses,
		});
		api.renderer!.renderPreset({ body, preloadScript });
	},
} satisfies PageRenderConfig;
