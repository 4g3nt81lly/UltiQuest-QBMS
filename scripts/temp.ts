import fs from 'fs-extra';
import * as cheerio from 'cheerio';
import { resolve } from 'path';
import { minify, prettify } from 'htmlfy';

const TAGS = {
	B1: ['Program Structure'],
	B2: ['Method Calls', 'Call Graphs'],
	B3: ['Classes', 'Objects', 'Variables'],
	B4: ['Data Flow'],
	B5: ['Conditions', 'Loops', 'Execution Flow', 'Flowcharts'],
	A1: ['Data Abstraction Specifications'],
	A2: ['Data Abstraction Testing'],
	A3: ['Data Abstraction Implementation'],
	A4: ['Types', 'Interfaces'],
	A5: ['Multiple Interfaces'],
	A6: ['Extends', 'Overriding'],
	A7: ['Abstract Classes', 'Overloading'],
	C1: ['Exception Handling'],
	C2: ['Exception Hierarchy', 'Unchecked Exceptions', 'Assertions'],
	C3: ['Testing Exceptions'],
	C4: ['Class Diagrams'],
	C5: ['Sequence Diagrams'],
	C6: ['Type Hierarchy Implementation'],
	C7: ['Equals', 'Hashcode'],
	C8: ['Bidirectional Relationships'],
	D1: ['Cohesion', 'Coupling'],
	D2: ['Liskov Substitution Principle'],
	D3: ['Refactoring'],
	D4: ['Composite Pattern'],
	D5: ['Observer Pattern'],
	D6: ['Singleton Pattern'],
	D7: ['Basic Iterator'],
	D8: ['Custom Iterator'],
};

const WORK_DIR = '/Users/agentbilly/Downloads';

type QuestionDataset = {
	title: string;
	topic: string;
	tags: string[];
	[key: string]: any;
}[];

async function main() {
	const dataset: QuestionDataset = await fs.readJson(
		resolve(WORK_DIR, 'dataset.json')
	);
	for (const question of dataset) {
		const $ = cheerio.load(question.html, {}, false);
		// Remove all style and script tags
		$('style').remove();
		$('script').remove();
		// Remove all attributes from every elements
		$('*').each(function () {
			const element = $(this);
			const updateAttributes: Record<string, null> = {};
			for (const attribute of Object.keys(element.attr() ?? {})) {
				updateAttributes[attribute] = null;
			}
			element.attr(updateAttributes);
		});
		const html = $.html().trim();
		question.pretty_html = prettify(html, { ignore: ['pre'], strict: true });
		question.minified_html = minify(html);
		question.plain_text = $.text().trim();

		delete question.html;
	}

	await fs.writeJson(resolve(WORK_DIR, '../Desktop/dataset.json'), dataset);
}

main().catch((error) => {
	if (error instanceof Error) {
		error = error.message;
	}
	console.error(error);
});
