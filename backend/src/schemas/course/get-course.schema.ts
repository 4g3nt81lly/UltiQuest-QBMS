export interface GetCoursePayload {
	users?: boolean;
	questions?: Partial<{
		query: QuestionQueryAnyClausePayload;
		select: (typeof selectableQuestionFields)[number][];
		limit: number;
	}>;
	tagTree?: boolean;
}

export type QuestionQueryAnyClausePayload =
	| QuestionQueryNotExpressionPayload
	| QuestionQueryOrExpressionPayload
	| QuestionQueryAndExpressionPayload
	| QuestionQueryClausePayload;

export type QuestionQueryClausePayload =
	| QuestionQueryStringClausePayload
	| QuestionQueryEnumClausePayload
	| QuestionQueryArrayClausePayload<string>
	| QuestionQueryTreeTagClausePayload;

export type QuestionQueryNotExpressionPayload = {
	not: QuestionQueryAnyClausePayload;
};

export type QuestionQueryOrExpressionPayload = {
	or: QuestionQueryAnyClausePayload[];
};

export type QuestionQueryAndExpressionPayload = {
	and: QuestionQueryAnyClausePayload[];
};

export type QuestionQueryStringClausePayload =
	| { equals: string }
	| { matches: string }
	| { contains: string }
	| { in: string[] };

export type QuestionQueryEnumClausePayload = { is: number } | { anyOf: number[] };

export type QuestionQueryArrayClausePayload<Element> =
	| { has: Element }
	| { contains: Element[] };

export type QuestionQueryTreeTagNodePredicatePayload = {
	name: QuestionQueryStringClausePayload;
	description: QuestionQueryStringClausePayload;
};

export type QuestionQueryTreeTagClausePayload =
	| { contains: string | string[] | QuestionQueryTreeTagNodePredicatePayload }
	| { ancestorOf: string | string[] }
	| { descendantOf: string | string[] };

const selectableQuestionFields = [
	'title',
	'description',
	'contentType',
	'content',
	'source',
	'plainTags',
	'treeTags',
] as const;

export default {
	$schema: 'https://json-schema.org/draft-07/schema',
	$id: '/v1/get-course.schema.json',
	description: 'Schema for GET /course/:courseId request payload',
	type: 'object',
	definitions: {
		anyClause: {
			oneOf: [
				{ $ref: '#/definitions/notClause' },
				{ $ref: '#/definitions/orClause' },
				{ $ref: '#/definitions/andClause' },
				{ $ref: '#/definitions/stringClause' },
				{ $ref: '#/definitions/enumClause' },
				{ $ref: '#/definitions/stringArrayClause' },
				{ $ref: '#/definitions/treeTagsClause' },
			],
		},
		notClause: {
			type: 'object',
			properties: {
				not: {
					$ref: '#/definitions/anyClause',
				},
			},
			minProperties: 1,
			additionalProperties: false,
		},
		orClause: {
			type: 'object',
			properties: {
				or: {
					type: 'array',
					items: {
						$ref: '#/definitions/anyClause',
					},
				},
			},
			minProperties: 1,
			additionalProperties: false,
		},
		andClause: {
			type: 'object',
			properties: {
				and: {
					type: 'array',
					items: {
						$ref: '#/definitions/anyClause',
					},
				},
			},
			minProperties: 1,
			additionalProperties: false,
		},
		stringClause: {
			oneOf: [
				{
					type: 'object',
					properties: {
						equals: {
							type: 'string',
						},
					},
					minProperties: 1,
					additionalProperties: false,
				},
				{
					type: 'object',
					properties: {
						matches: {
							type: 'string',
						},
					},
					minProperties: 1,
					additionalProperties: false,
				},
				{
					type: 'object',
					properties: {
						contains: {
							type: 'string',
						},
					},
					minProperties: 1,
					additionalProperties: false,
				},
				{
					type: 'object',
					properties: {
						in: {
							type: 'array',
							items: {
								type: 'string',
							},
						},
					},
					minProperties: 1,
					additionalProperties: false,
				},
			],
		},
		enumClause: {
			oneOf: [
				{
					type: 'object',
					properties: {
						is: {
							type: 'integer',
						},
					},
					minProperties: 1,
					additionalProperties: false,
				},
				{
					type: 'object',
					properties: {
						anyOf: {
							type: 'array',
							items: {
								type: 'integer',
							},
						},
					},
					minProperties: 1,
					additionalProperties: false,
				},
			],
		},
		stringArrayClause: {
			oneOf: [
				{
					type: 'object',
					properties: {
						has: {
							type: 'string',
						},
					},
					minProperties: 1,
					additionalProperties: false,
				},
				{
					type: 'object',
					properties: {
						contains: {
							type: 'array',
							items: {
								type: 'string',
							},
						},
					},
					minProperties: 1,
					additionalProperties: false,
				},
			],
		},
		treeTagPredicate: {
			type: 'object',
			properties: {
				name: {
					$ref: '#/definitions/stringClause',
				},
				description: {
					$ref: '#/definitions/stringClause',
				},
			},
			minProperties: 1,
			additionalProperties: false,
		},
		treeTagsClause: {
			oneOf: [
				{
					type: 'object',
					properties: {
						contains: {
							oneOf: [
								{ type: 'string' },
								{ type: 'array', items: { type: 'string' } },
								{ $ref: '#/definitions/treeTagPredicate' },
							],
						},
					},
					minProperties: 1,
					additionalProperties: false,
				},
				{
					type: 'object',
					properties: {
						ancestorOf: {
							oneOf: [
								{ type: 'string' },
								{ type: 'array', items: { type: 'string' } },
								// TODO: Support predicates
							],
						},
					},
					minProperties: 1,
					additionalProperties: false,
				},
				{
					type: 'object',
					properties: {
						descendantOf: {
							oneOf: [
								{ type: 'string' },
								{ type: 'array', items: { type: 'string' } },
								// TODO: Support predicates
							],
						},
					},
					minProperties: 1,
					additionalProperties: false,
				},
				{
					type: 'object',
					properties: {
						siblingTo: {
							oneOf: [
								{ type: 'string' },
								{ type: 'array', items: { type: 'string' } },
								// TODO: Support predicates
							],
						},
					},
					minProperties: 1,
					additionalProperties: false,
				},
			],
		},
	},
	properties: {
		users: {
			type: 'boolean',
		},
		questions: {
			type: 'object',
			properties: {
				query: {
					$ref: '#/definitions/anyClause',
				},
				select: {
					type: 'array',
					items: {
						type: 'string',
						enum: selectableQuestionFields,
					},
				},
				limit: {
					type: 'integer',
					minimum: 1,
					maximum: Number.MAX_VALUE,
				},
			},
			additionalProperties: false,
		},
		tagTree: {
			type: 'boolean',
		},
	},
	additionalProperties: false,
};
