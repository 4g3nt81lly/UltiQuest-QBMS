import type { PageRenderConfig } from '@server/types';
import { StatusCodes } from 'http-status-codes';

export default {
	path: '/login',
	async handler({ request, response, renderer }) {
		try {
			await this.backendAPI(request).get('/user?exists', {
				expectedStatusCodes: [StatusCodes.OK],
			});
			response.redirect('/dashboard');
			return true;
		} catch {
			const { body } = this.entry.render.renderLoginPage();
			renderer!.renderPreset({ body });
		}
	},
} satisfies PageRenderConfig;
