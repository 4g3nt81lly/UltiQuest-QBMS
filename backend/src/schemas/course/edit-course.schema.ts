import type { Nullable } from '~/types/utility';
import type { ITreeTagMetadata } from '../tag/TreeTagMetadata';
import type { ITreeTagNode } from '../tag/TreeTagNode';

export type UpdatedTreeTagNode = {
	id: string;
	name?: string;
	description?: string;
	metadata?: ITreeTagMetadata;
};

export type NewTreeTagNodePayload = TagTreeInsertPayload['subtree'];

export type TagTreeInsertPayload = {
	action: 'insert';
	parent?: ITreeTagNode['id'];
	subtree: Omit<UpdatedTreeTagNode, 'id' | 'name'> & {
		name: string;
		children?: NewTreeTagNodePayload[];
	};
};

export type TagTreeDeletePayload = {
	action: 'delete';
	tag: Pick<UpdatedTreeTagNode, 'id'>;
	recursive: boolean;
};

export type UpdatedTagTreeNodePayload = TagTreeUpdatePayload['tag'];

export type TagTreeUpdatePayload = {
	action: 'update';
	tag: UpdatedTreeTagNode;
};

export type UpdatedTagTreePayload = TagTreeReplacePayload['tree'];

export type TagTreeReplacePayload = {
	action: 'replace';
	tree: UpdatedTreeTagNode & {
		children: UpdatedTagTreePayload[];
	};
};

export type EditCoursePayload = Partial<{
	name: string;
	description: string;
	tagTree: Nullable<
		| TagTreeInsertPayload
		| TagTreeDeletePayload
		| TagTreeUpdatePayload
		| TagTreeReplacePayload
	>;
}>;

export default {
	$schema: 'https://json-schema.org/draft-07/schema',
	$id: '/v1/edit-course.schema.json',
	description: 'Payload schema for editing course details.',
	type: 'object',
	definitions: {
		tagTreeInsertPayloadNode: {
			type: 'object',
			properties: {
				name: {
					type: 'string',
				},
				description: {
					type: 'string',
				},
				metadata: {
					$ref: '#/definitions/treeTagMetadata',
				},
				children: {
					type: 'array',
					items: {
						$ref: '#/definitions/tagTreeInsertPayloadNode',
					},
				},
			},
			required: ['name'],
			additionalProperties: false,
		},
		tagTreeInsertPayload: {
			type: 'object',
			properties: {
				action: {
					type: 'string',
					enum: ['insert'],
				},
				parent: {
					type: 'string',
				},
				subtree: {
					$ref: '#/definitions/tagTreeInsertPayloadNode',
				},
			},
			required: ['action', 'subtree'],
			additionalProperties: false,
		},
		tagTreeDeletePayloadNode: {
			type: 'object',
			properties: {
				id: {
					type: 'string',
				},
			},
			required: ['id'],
			additionalProperties: false,
		},
		tagTreeDeletePayload: {
			type: 'object',
			properties: {
				action: {
					type: 'string',
					enum: ['delete'],
				},
				tag: {
					$ref: '#/definitions/tagTreeDeletePayloadNode',
				},
				recursive: {
					type: 'boolean',
				},
			},
			required: ['action', 'tag', 'recursive'],
			additionalProperties: false,
		},
		tagTreeUpdatePayloadNode: {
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
				metadata: {
					$ref: '#/definitions/treeTagMetadata',
				},
			},
			required: ['id'],
			additionalProperties: false,
		},
		tagTreeUpdatePayload: {
			type: 'object',
			properties: {
				action: {
					type: 'string',
					enum: ['update'],
				},
				tag: {
					$ref: '#/definitions/tagTreeUpdatePayloadNode',
				},
			},
			required: ['action', 'tag'],
			additionalProperties: false,
		},
		tagTreeReplacePayloadNode: {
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
				metadata: {
					$ref: '#/definitions/treeTagMetadata',
				},
				children: {
					type: 'array',
					items: {
						$ref: '#/definitions/tagTreeReplacePayloadNode',
					},
				},
			},
			required: ['id'],
			additionalProperties: false,
		},
		tagTreeReplacePayload: {
			type: 'object',
			properties: {
				action: {
					type: 'string',
					enum: ['replace'],
				},
				tree: {
					$ref: '#/definitions/tagTreeReplacePayloadNode',
				},
			},
			required: ['action', 'tree'],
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
					$ref: '#/definitions/tagTreeInsertPayload',
				},
				{
					$ref: '#/definitions/tagTreeDeletePayload',
				},
				{
					$ref: '#/definitions/tagTreeUpdatePayload',
				},
				{
					$ref: '#/definitions/tagTreeReplacePayload',
				},
			],
		},
	},
};
