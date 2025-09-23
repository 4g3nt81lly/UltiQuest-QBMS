import type { PageRenderConfig } from '@server/types';
import { StatusCodes } from 'http-status-codes';

export default {
	id: 'login',
	path: '/login',
	async handler(api) {
		try {
			await this.backendAPI(api.request).get('/user?exists', {
				expectedStatusCodes: [StatusCodes.OK],
			});
			api.response.redirect('/dashboard');
			return true;
		} catch {
			const { body } = api.entry.render.renderLoginPage();
			api.renderer!.renderPreset({ body });
		}
	},
} satisfies PageRenderConfig;
