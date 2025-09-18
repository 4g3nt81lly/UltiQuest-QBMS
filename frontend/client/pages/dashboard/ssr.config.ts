import { QuestionType } from '@client/types/dashboard/questions';
import type { PageRenderConfig } from '@server/types';

export default {
	id: 'dashboard',
	path: '/dashboard',
	async handler(api) {
		const { body, preloadScript } = api.renderDashboardPage({
			questions: [
				{
					id: '123',
					title: 'Mock Question',
					type: QuestionType.PRAIRIELEARN,
					inputTags: ['A1'],
				},
			],
		});
		api.renderer.renderPreset({ body, preloadScript });
	},
} satisfies PageRenderConfig;
