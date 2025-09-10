import { QuestionType } from '@client/types/dashboard/questions';
import type { PageRenderConfig } from '@server/types';

export default {
	path: '/dashboard',
	render({ render }) {
		return render.renderDashboardPage({
			questions: [
				{
					id: '123',
					title: 'Mock Question',
					type: QuestionType.PRAIRIELEARN,
					inputTags: ['A1'],
				},
			],
		});
	},
	postprocess({ templateHTML, renderResult }) {
		const { head = '', body, preloadScript } = renderResult;
		return templateHTML
			.replace('<!--dashboard-head-->', head)
			.replace('<!--dashboard-root-->', body)
			.replace('<!--dashboard-preload-script-->', preloadScript!);
	},
} satisfies PageRenderConfig;
