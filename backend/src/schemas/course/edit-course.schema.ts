import type { Nullable } from '~/types/utility';
import type { ITreeTagMetadata } from '../tag/TreeTagMetadata';

export type NewTreeTagNodePayload = {
	name: string;
	description: string;
	children: TagTreeEditPayload[];
	metadata?: ITreeTagMetadata;
};

export type EditTreeTagNodePayload = {
	id: string;
	name?: string;
	description?: string;
	children: TagTreeEditPayload[];
	metadata?: ITreeTagMetadata;
};

export type TagTreeEditPayload = NewTreeTagNodePayload | EditTreeTagNodePayload;

export type EditCoursePayload = Partial<{
	name: string;
	description: string;
	tagTree: Nullable<TagTreeEditPayload>;
}>;

export default {
	$schema: 'https://json-schema.org/draft-07/schema',
	$id: '/v1/edit-course.schema.json',
	description: 'Payload schema for editing course details.',
	type: 'object',
	definitions: {
		treeTagNode: {
			oneOf: [
				{
					$ref: '#/definitions/newTreeTagNode',
				},
				{
					$ref: '#/definitions/editExistingTreeTagNode',
				},
			],
		},
		newTreeTagNode: {
			description: 'A new tree tag node',
			type: 'object',
			properties: {
				name: {
					type: 'string',
				},
				description: {
					type: 'string',
				},
				children: {
					type: 'array',
					items: {
						$ref: '#/definitions/treeTagNode',
					},
				},
				metadata: {
					$ref: '#/definitions/treeTagMetadata',
				},
			},
			required: ['name', 'description', 'children'],
			additionalProperties: false,
		},
		editExistingTreeTagNode: {
			description: 'An existing tree tag node',
			type: 'object',
			properties: {
				id: {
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
						$ref: '#/definitions/treeTagNode',
					},
				},
				metadata: {
					$ref: '#/definitions/treeTagMetadata',
				},
			},
			required: ['id', 'children'],
			additionalProperties: false,
		},
		treeTagMetadata: {
			type: 'object',
			properties: {},
			additionalProperties: false,
		},
	},
	properties: {
		name: {
			description: 'A new course name',
			type: 'string',
		},
		description: {
			description: 'A new course description',
			type: 'string',
		},
		tagTree: {
			description: 'A new tag tree',
			oneOf: [
				// Null to clear the tag tree
				{
					type: 'null',
				},
				{
					$ref: '#/definitions/treeTagNode',
				},
			],
		},
	},
};
