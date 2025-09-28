import type { PageRenderResult } from '../types';

export default class PageRenderer {
	private html: string;

	public constructor(templateHTML: string) {
		this.html = templateHTML;
	}

	public get renderedHTML() {
		return this.html;
	}

	public renderPreset(renderResult: Partial<PageRenderResult>) {
		const { title, head, body, preloadScript } = renderResult;
		if (title) {
			this.html = this.html.replace('<!--TITLE-->', () => title);
		}
		if (head) {
			this.html = this.html.replace('<!--HEAD-->', () => head);
		}
		if (body) {
			this.html = this.html.replace('<!--BODY-->', () => body);
		}
		if (preloadScript) {
			this.html = this.html.replace(
				'<!--PRELOAD-SCRIPT-->',
				() => preloadScript
			);
		}
	}
}
