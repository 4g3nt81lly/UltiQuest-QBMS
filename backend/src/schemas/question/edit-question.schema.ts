import createQuestionSchema, {
	type CreateQuestionPayload,
} from './create-question.schema';

export type EditQuestionPayload = Partial<
	Pick<
		CreateQuestionPayload,
		'title' | 'description' | 'contentType' | 'content' | 'plainTags'
	> & {
		treeTags: string[];
	}
>;

const properties = createQuestionSchema.properties;

export default {
	$schema: 'https://json-schema.org/draft-07/schema',
	$id: '/v1/edit-question.schema.json',
	description: 'Payload schema for editing a question.',
	type: 'object',
	properties: {
		title: properties.title,
		description: properties.description,
		contentType: properties.contentType,
		content: properties.content,
		plainTags: properties.plainTags,
		treeTags: {
			type: 'array',
			items: {
				type: 'string',
			},
		},
	},
};
