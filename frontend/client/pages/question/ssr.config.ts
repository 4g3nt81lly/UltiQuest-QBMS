import type { PageRenderConfig } from '@server/types';

export default {
	id: 'question',
	path: '/question/:questionId',
	handler(api) {
		const { questionId } = api.request.params;
		const { body } = api.renderQuestionPage();
		api.renderer.renderPreset({ title: questionId, body });
	},
} satisfies PageRenderConfig;
