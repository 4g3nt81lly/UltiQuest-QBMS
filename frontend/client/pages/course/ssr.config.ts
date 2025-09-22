import type { PageRenderConfig } from '@server/types';

export default {
	id: 'course',
	path: '/course/:courseId',
	async handler(api) {
		const { courseId } = api.request.params;
		const now = new Date();
		const { body, preloadScript } = api.renderCoursePage({
			course: {
				id: courseId,
				name: 'Test Course',
				description: '',
				questions: [],
				createdAt: now.toString(),
				updatedAt: now.toString(),
			},
		});
		api.renderer.renderPreset({
			title: `Course ${courseId}`,
			body,
			preloadScript,
		});
	},
} satisfies PageRenderConfig;
