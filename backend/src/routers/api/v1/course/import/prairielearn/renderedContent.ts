import axios from 'axios';
import * as cheerio from 'cheerio';
import { minify, prettify, type UserConfig as HTMLfyConfig } from 'htmlfy';
import { APIError } from '~/errors/api';
import { PRAIRIELEARN_URI } from '~/shared/Environment';

export type PLQuestionContentOptions = {
	mode?: 'plain' | 'minified' | 'pretty';
};

// TODO: Return other HTML contents in addition to question body
export default async function getRenderedContent(
	id: string,
	options: PLQuestionContentOptions = {}
) {
	const { mode = 'plain' } = options;
	const { data: questionPageHTML } = await axios.get(
		new URL(`pl/course/1/question/${id}/preview`, PRAIRIELEARN_URI).href
	);
	if (typeof questionPageHTML !== 'string') {
		throw new APIError(`Question #${id} responded with invalid content.`);
	}
	const questionPage_$ = cheerio.load(questionPageHTML);
	const questionBody = questionPage_$('div.question-block > div.question-body').html();
	if (questionBody === null) {
		throw new APIError('Question body element not found.');
	}
	const htmlfyConfig: HTMLfyConfig = { ignore: ['pre'] };
	switch (mode) {
		case 'plain':
			return questionBody.trim();
		case 'minified':
			return minify(questionBody, htmlfyConfig);
		case 'pretty':
			return prettify(questionBody.trim(), htmlfyConfig);
	}
}
