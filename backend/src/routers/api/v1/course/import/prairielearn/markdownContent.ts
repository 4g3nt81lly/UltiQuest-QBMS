import * as cheerio from 'cheerio';
import { minify, prettify, type UserConfig as HTMLfyConfig } from 'htmlfy';
import TurndownService from 'turndown';
import { APIError } from '~/errors/api';
import getRenderedContent from './renderedContent';

export default async function getMarkdownContent(id: string) {
	const renderedContent = await getRenderedContent(id);
	try {
		const $ = cheerio.load(renderedContent, {}, false);

		// Remove style and script tags
		$('style').remove();
		$('script').remove();
		// Remove pl-code line numbers
		$('td.linenos').remove();

		// Remove all helper buttons (?) before removing attributes
		$('fieldset button[type="button"]')
			.filter(function () {
				if (!this.firstChild) return false;
				const firstChild = $(this.firstChild);
				return firstChild.hasClass('fa-circle-question');
			})
			.remove();

		// Remove all attributes from every elements
		$('*').each(function () {
			const element = $(this);
			const updateAttributes: Record<string, null> = {};
			for (const attribute of Object.keys(element.attr() ?? {})) {
				updateAttributes[attribute] = null;
			}
			element.attr(updateAttributes);
		});

		// Remove all comments
		$('*')
			.contents()
			.filter(function () {
				return this.nodeType === 8;
			})
			.remove();

		const htmlfyConfig: HTMLfyConfig = { ignore: ['pre'] };
		const minified = minify($.html(), htmlfyConfig);
		const prettified = prettify(minified, htmlfyConfig);

		const turndownService = new TurndownService();
		return turndownService.turndown(prettified);
	} catch (error) {
		console.error('Failed to get markdown content:', error);
		throw new APIError('Failed to get markdown content.');
	}
}
