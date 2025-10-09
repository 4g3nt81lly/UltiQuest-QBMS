export interface IQuestion {
	id: string;
	course: string;
	title: string;
	description: string;
	contentType: QuestionContentType;
	content: string;
	source: QuestionSourceType;
	sourceTags: string[];
	treeTags: IQuestionTreeTag[];
	metadata: any;
	createdAt: string;
	updatedAt: string;
}

export type IQuestionId = IQuestion['id'];

export type EditableQuestion = Pick<
	IQuestion,
	'title' | 'description' | 'contentType' | 'content' | 'sourceTags'
>;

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

export interface IQuestionTreeTag {
	root: IQuestionTreeTagNode;
}

export interface IQuestionTreeTagNode {
	name: string;
	description?: string;
	children: IQuestionTreeTagNode[];
}

export type PLQuestionMetadata = {
	qid: string;
};
