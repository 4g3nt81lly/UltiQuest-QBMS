import treeTagSchema from '../tag/tree-tag-metadata.schema.json';
import type { ITreeTagMetadata } from '../tag/TreeTagMetadata';
import createQuestionSchema, {
	type CreateQuestionPayload,
} from './create-question.schema';

export type EditQuestionPayload = Partial<
	Pick<
		CreateQuestionPayload,
		'title' | 'description' | 'contentType' | 'content' | 'plainTags'
	> & {
		treeTags: (string | EditQuestionNewTreeTagNode)[];
	}
>;

type EditQuestionNewTreeTagNode = {
	parent?: string;
	name: string;
	description?: string;
	children: EditQuestionNewTreeTagNode[];
	metadata?: ITreeTagMetadata;
};

const properties = createQuestionSchema.properties;

export default {
	$schema: 'https://json-schema.org/draft-07/schema',
	$id: '/v1/edit-question.schema.json',
	description: 'Payload schema for editing a question.',
	type: 'object',
	definitions: {
		newTreeTagNode: {
			type: 'object',
			properties: {
				// ID of an existing tree tag node to attach to
				parent: {
					type: 'string',
				},
				name: {
					type: 'string',
				},
				description: {
					type: 'string',
				},
				children: {
					type: 'array',
					items: {
						$ref: '#/definitions/newTreeTagNode',
					},
				},
				metadata: treeTagSchema,
			},
			required: ['name', 'children'],
			additionalProperties: false,
		},
	},
	properties: {
		title: properties.title,
		description: properties.description,
		contentType: properties.contentType,
		content: properties.content,
		plainTags: properties.plainTags,
		treeTags: {
			type: 'array',
			items: {
				oneOf: [
					// ID of an existing tree tag
					{
						type: 'string',
					},
					// Payload for a new tag
					{
						$ref: '#/definitions/newTreeTagNode',
					},
				],
			},
		},
	},
};
