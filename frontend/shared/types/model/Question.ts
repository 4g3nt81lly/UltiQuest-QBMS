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

export const questionSourceTypeDisplayName = new Map([
	[QuestionSourceType.PRAIRIELEARN, 'PrairieLearn'],
]);

export const questionSourceTypes = [...questionSourceTypeDisplayName.keys()];

export enum QuestionContentType {
	TEXT = 0,
	MARKDOWN = 1,
	HTML = 2,
}

export type PLQuestionMetadata = {
	qid: string;
};

// Question Query

const selectableQuestionFields = [
	'title',
	'description',
	'contentType',
	'content',
	'source',
	'plainTags',
	'treeTags',
] as const;

export const selectableQuestionFieldsText: Record<
	QuestionSelectableField,
	string
> = {
	title: 'Title',
	description: 'Description',
	contentType: 'Content Type',
	content: 'Content',
	source: 'Source',
	plainTags: 'Plain Tags',
	treeTags: 'Tree Tags',
};

export type QuestionSelectableField = (typeof selectableQuestionFields)[number];

export type QuestionQueryAnyClause =
	| QuestionQueryNotExpression
	| QuestionQueryOrExpression
	| QuestionQueryAndExpression
	| QuestionQueryClause;

export type QuestionQueryNotExpression = {
	not: QuestionQueryAnyClause;
};

export type QuestionQueryOrExpression = {
	or: QuestionQueryAnyClause[];
};

export type QuestionQueryAndExpression = {
	and: QuestionQueryAnyClause[];
};

export type QuestionQueryClause =
	| { title: QuestionQueryStringClause }
	| { description: QuestionQueryStringClause }
	| { contentType: QuestionQueryEnumClause }
	| { content: QuestionQueryStringClause }
	| { source: QuestionQueryEnumClause }
	| { plainTags: QuestionQueryArrayClause<string> }
	| { treeTags: QuestionQueryTreeTagClause };

export type QuestionQueryStringClause =
	| { equals: string }
	| { matches: string }
	| { contains: string }
	| { in: string[] };

export type QuestionQueryEnumClause = { is: number } | { anyOf: number[] };

export type QuestionQueryArrayClause<Element> =
	| { has: Element }
	| { contains: Element[] };

export type QuestionQueryTreeTagNodePredicate = {
	name: QuestionQueryStringClause;
	description: QuestionQueryStringClause;
};

export type QuestionQueryTreeTagClause =
	| { contains: string | string[] | QuestionQueryTreeTagNodePredicate }
	| { ancestorOf: string | string[] }
	| { descendantOf: string | string[] };

export type QuestionQueryClauseOption<
	QuestionField extends QuestionSelectableField = QuestionSelectableField,
> = {
	id: `${QuestionField}:${string}`;
	field: QuestionField;
	value: string;
	clause: QuestionQueryClause;
};
