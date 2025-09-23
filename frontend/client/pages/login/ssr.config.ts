import type { PageRenderConfig } from '@server/types';

export default {
	id: 'login',
	path: '/login',
	handler(api) {
		// TODO: Redirect to dashboard if already logged in
		const { body } = api.entry.render.renderLoginPage();
		api.renderer.renderPreset({ body });
	},
} satisfies PageRenderConfig;
