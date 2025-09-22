import type { PageRenderConfig } from '@server/types';

export default {
	id: 'dashboard',
	path: '/dashboard',
	async handler(api) {
		const now = Date.now().toString();
		const { body, preloadScript } = api.renderDashboardPage({
			courses: [
				{
					id: '123',
					name: 'Test Course',
					description: 'This is a mock course for testing purposes.',
					questions: [],
					createdAt: now,
					updatedAt: now,
				},
			],
		});
		api.renderer.renderPreset({ body, preloadScript });
	},
} satisfies PageRenderConfig;
