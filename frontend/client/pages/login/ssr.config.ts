import type { PageRenderConfig } from '@server/types';

export default {
	path: '/login',
	render({ render }) {
		return render.renderLoginPage();
	},
	postprocess({ templateHTML, renderResult }) {
		const { body } = renderResult;
		return templateHTML.replace('<!--login-root-->', body);
	},
} satisfies PageRenderConfig;
