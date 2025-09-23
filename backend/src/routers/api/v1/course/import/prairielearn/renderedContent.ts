import axios from 'axios';
import * as cheerio from 'cheerio';
import { minify, prettify, type UserConfig as HTMLfyConfig } from 'htmlfy';
import { StatusCodes } from 'http-status-codes';
import path from 'path';
import { APIError } from '~/errors/api';
import { PRAIRIELEARN_URI } from '~/shared/Environment';

export type PLQuestionContentOptions = {
	mode?: 'plain' | 'minified' | 'pretty';
};

// TODO: Return other HTML contents in addition to question body
export default async function getRenderedContent(
	qid: string,
	options: PLQuestionContentOptions = {}
) {
	const { mode = 'plain' } = options;
	const questionURI = path.join('/pl/course/1/course_admin/questions/qid', qid);
	const { data: questionPageHTML } = await axios.get(
		new URL(questionURI, PRAIRIELEARN_URI).href,
		{ validateStatus: (status) => status === StatusCodes.OK }
	);
	if (typeof questionPageHTML !== 'string') {
		throw new APIError(`PL question '${qid}' responded with invalid content.`);
	}
	const questionPage_$ = cheerio.load(questionPageHTML);
	const questionBody = questionPage_$('form.question-form div.question-body').html();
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
