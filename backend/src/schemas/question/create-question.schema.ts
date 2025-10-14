import { QuestionContentType, QuestionSourceType } from './Question';

export type CreateQuestionPayload = {
	course: string;
	title: string;
	description?: string;
	contentType?: QuestionContentType;
	content: string;
	source: QuestionSourceType;
	plainTags?: string[];
	treeTags?: string[];
};

export default {
	$schema: 'https://json-schema.org/draft-07/schema',
	$id: '/v1/create-question.schema.json',
	description: 'Payload schema for creating a new question entry.',
	type: 'object',
	properties: {
		course: {
			type: 'string',
		},
		title: {
			type: 'string',
		},
		description: {
			type: 'string',
		},
		contentType: {
			type: 'integer',
			enum: Object.values(QuestionContentType).filter(Number.isInteger),
		},
		content: {
			type: 'string',
		},
		source: {
			type: 'integer',
			enum: Object.values(QuestionSourceType).filter(Number.isInteger),
		},
		plainTags: {
			type: 'array',
			items: {
				type: 'string',
			},
		},
		treeTags: {
			// Array of tree tag IDs
			type: 'array',
			items: {
				type: 'string',
			},
		},
	},
	required: ['course', 'title', 'content', 'source'],
	additionalProperties: false,
};
