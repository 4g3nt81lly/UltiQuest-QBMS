import type { ITreeTagNode } from './TreeTag';

export interface IQuestion {
	id: string;
	course: string;
	title: string;
	description: string;
	contentType: QuestionContentType;
	content: string;
	source: QuestionSourceType;
	plainTags: string[];
	treeTags: ITreeTagNode[];
	metadata: any;
	createdAt: string;
	updatedAt: string;
}

export type IQuestionId = IQuestion['id'];

export type QuestionEditPayload = Pick<
	IQuestion,
	'title' | 'description' | 'contentType' | 'content' | 'plainTags'
> & { treeTags: string[] };

export type Questions = IQuestion[];

export enum QuestionSourceType {
	PRAIRIELEARN = 0,
}

export const questionSourceTypeNames: Record<QuestionSourceType, string> = {
	[QuestionSourceType.PRAIRIELEARN]: 'PrairieLearn',
};

export enum QuestionContentType {
	TEXT = 0,
	MARKDOWN = 1,
	HTML = 2,
}

export type PLQuestionMetadata = {
	qid: string;
};
