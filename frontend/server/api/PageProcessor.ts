import type { PageRenderResult } from '../types';

export default class PageProcessor {
	private html: string;

	constructor(templateHTML: string) {
		this.html = templateHTML;
	}

	get processedHTML() {
		return this.html;
	}

	populatePreset(renderResult: Partial<PageRenderResult>) {
		const { title, head, body, preloadScript } = renderResult;
		if (title !== undefined) {
			this.html = this.html.replace('<!--TITLE-->', () => title);
		}
		if (head !== undefined) {
			this.html = this.html.replace('<!--HEAD-->', () => head);
		}
		if (body !== undefined) {
			this.html = this.html.replace('<!--BODY-->', () => body);
		}
		if (preloadScript !== undefined) {
			this.html = this.html.replace(
				'<!--PRELOAD-SCRIPT-->',
				() => preloadScript
			);
		}
	}
}
