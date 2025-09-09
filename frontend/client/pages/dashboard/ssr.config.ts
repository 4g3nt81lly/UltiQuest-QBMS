import type { PageRenderConfig } from '@server/types';

export default {
	path: '/dashboard',
	render({ render }) {
		return render.renderDashboardPage();
	},
	postprocess({ templateHTML, renderResult }) {
		const { head = '', body } = renderResult;
		return templateHTML
			.replace('<!--dashboard-head-->', head)
			.replace('<!--dashboard-root-->', body);
	},
} satisfies PageRenderConfig;
