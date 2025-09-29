import type { PageRenderConfig } from '@server/types';
import { StatusCodes } from 'http-status-codes';

export default {
	path: '/login',
	async handler({ server, request, response, renderer, processor }) {
		try {
			await server.backendAPI(request).get('/user?exists', {
				expectedStatusCodes: [StatusCodes.OK],
			});
			response.redirect('/dashboard');
		} catch {
			const { body } = renderer.renderLoginPage();
			processor!.populatePreset({ body });
			this.sendPage();
		}
	},
} satisfies PageRenderConfig;
