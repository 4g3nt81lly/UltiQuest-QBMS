import { renderToString } from 'react-dom/server';
import type { PageRenderResult } from './types';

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
			this.html = this.html.replace('<!--TITLE-->', title);
		}
		if (head) {
			const headContent = renderToString(head);
			this.html = this.html.replace('<!--HEAD-->', headContent);
		}
		if (body) {
			const bodyContent = renderToString(body);
			this.html = this.html.replace('<!--BODY-->', bodyContent);
		}
		if (preloadScript) {
			const preloadScriptContent = renderToString(preloadScript);
			this.html = this.html.replace(
				'<!--PRELOAD-SCRIPT-->',
				preloadScriptContent
			);
		}
	}
}
