import axios from 'axios';
import * as cheerio from 'cheerio';
import { validate } from 'jsonschema';
import { InternalServerError } from '~/errors/api';
import plQuestionDataSchema from '~/schemas/prairielearn/pl-question-data.schema.json';
import { PRAIRIELEARN_URI } from '~/shared/Environment';
import type { PLQuestionData } from './types';

export type PLQuestionEntry = Required<
	Pick<PLQuestionData, 'id' | 'qid' | 'title'> & { content: string; tags: string[] }
>;

export default async function getLoadedQuestions(qidPrefix: string) {
	const { data: questionsPageHTML } = await axios.get(
		new URL('/pl/course/1/course_admin/questions', PRAIRIELEARN_URI).href
	);
	if (typeof questionsPageHTML !== 'string') {
		throw new InternalServerError();
	}
	const questionsPage_$ = cheerio.load(questionsPageHTML);
	const questionsData = questionsPage_$('#questionsTable')?.data('data');
	if (!Array.isArray(questionsData)) {
		throw new InternalServerError();
	}
	const questions: PLQuestionData[] = questionsData;
	const outputQuestions: Omit<PLQuestionEntry, 'content'>[] = [];
	for (const question of questions) {
		if (!question.qid.startsWith(qidPrefix)) continue;
		const { valid } = validate(question, plQuestionDataSchema);
		if (!valid) continue;
		outputQuestions.push({
			id: question.id,
			qid: question.qid,
			title: question.title,
			tags: question.tags?.map((tag) => tag.name) ?? [],
		});
	}
	return outputQuestions;
}
