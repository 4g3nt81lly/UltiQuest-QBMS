import type { PageRenderConfig } from '@server/types';

export default {
	path: '/question/:questionId',
	render({ render }) {
		return render.renderQuestionPage();
	},
	postprocess({ request, templateHTML, renderResult }) {
		// TODO: Fetch question name
		const { questionId: questionName } = request.params;
		const { head = '', body } = renderResult;
		return templateHTML
			.replace('<!--question-title-->', questionName)
			.replace('<!--question-head-->', head)
			.replace('<!--question-root-->', body);
	},
} satisfies PageRenderConfig;
