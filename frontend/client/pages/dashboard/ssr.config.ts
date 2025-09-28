import type { DashboardPageUser } from '@client/stores/dashboard/types';
import {
	assertAPIResponseError,
	redirectToLoginIfUnauthorized,
} from '@server/helpers';
import type { PageRenderConfig } from '@server/types';
import { StatusCodes } from 'http-status-codes';

export default {
	path: '/dashboard',
	async handler({ request, response, renderer }) {
		let user: DashboardPageUser;
		try {
			user = await this.backendAPI(request).get<DashboardPageUser>(
				'/user?populate=courses',
				{ expectedStatusCodes: [StatusCodes.OK] }
			);
		} catch (error: any) {
			assertAPIResponseError(error, this.entry);
			if (redirectToLoginIfUnauthorized(error, response)) {
				return true;
			}
			throw error;
		}
		const { body, preloadScript } = this.entry.render.renderDashboardPage({
			courses: user.courses,
		});
		renderer!.renderPreset({ body, preloadScript });
	},
} satisfies PageRenderConfig;
