import { model, Schema, type Model, type Types } from 'mongoose';
import Constants from '~/shared/Constants';
import type { ISendableSchema, ITimestamped, ITimestampedSchema } from '../SchemaTypes';
import type {
	ITreeTagMetadata,
	ITreeTagMetadataMethods,
	ITreeTagMetadataSchema,
} from './TreeTagMetadata';
import TreeTagMetadataSchema from './TreeTagMetadata';

export interface ITreeTagNode extends ITimestamped {
	id: string;
	name: string;
	description: string;
	parent?: ITreeTagNode;
	children: ITreeTagNode[];
	metadata: ITreeTagMetadata;
}

export type PayloadTreeTagNode =
	| ITreeTagNode['id']
	| {
			name: string;
			description: string;
			children: PayloadTreeTagNode[];
			metadata: ITreeTagMetadata;
	  };

export interface ITreeTagNodeSchema extends ITimestampedSchema {
	readonly _id: Types.ObjectId;
	name: string;
	description: string;
	parent?: Types.ObjectId;
	children: Types.ObjectId[];
	metadata: ITreeTagMetadataSchema & ITreeTagMetadataMethods;
}

export interface ITreeTagNodeSchemaMethods extends ISendableSchema<ITreeTagNode> {}

type TreeTagNodeModelType = Model<ITreeTagNodeSchema, {}, ITreeTagNodeSchemaMethods>;

const TreeTagNodeSchema = new Schema<
	ITreeTagNodeSchema,
	TreeTagNodeModelType,
	ITreeTagNodeSchemaMethods
>(
	{
		name: {
			type: String,
			cast: 'Invalid type: name',
			required: [true, 'A tree tag node must have a name.'],
			trim: true,
			minLength: [1, 'Tree tag name must not be empty.'],
			maxLength: [
				Constants.TREE_TAG_NAME_MAX_LENGTH,
				`Tree tag name must not be longer than ${Constants.TREE_TAG_NAME_MAX_LENGTH} characters.`,
			],
		},
		description: {
			type: String,
			cast: 'Invalid type: description',
			required: [true, 'A tree tag must have a description.'],
			default: '',
			trim: true,
			maxLength: [
				Constants.TREE_TAG_DESCRIPTION_MAX_LENGTH,
				`A tree tag description must not be longer than ${Constants.TREE_TAG_DESCRIPTION_MAX_LENGTH} characters.`,
			],
		},
		parent: {
			type: Schema.Types.ObjectId,
			ref: 'TreeTagNode',
			cast: 'Invalid type: parent',
		},
		children: {
			type: [
				{
					type: Schema.Types.ObjectId,
					ref: 'TreeTagNode',
				},
			],
			required: [true, 'List of children is required.'],
			default: () => [],
		},
		metadata: {
			type: TreeTagMetadataSchema,
			required: [true, 'Tree tag metadata is required.'],
			default: () => ({}),
		},
	},
	{
		methods: {
			toData() {
				const data: ITreeTagNode = {
					id: this._id.toHexString(),
					name: this.name,
					description: this.description,
					children: [],
					metadata: this.metadata,
					createdAt: this.createdAt,
					updatedAt: this.updatedAt,
				};
				if (this.parent && this.populated('parent')) {
					const { parent } = this.$assertPopulated<{
						parent: ITreeTagNodeSchema & ITreeTagNodeSchemaMethods;
					}>('parent');
					data.parent = parent.toData();
				}
				if (this.populated('children')) {
					const { children } = this.$assertPopulated<{
						children: (ITreeTagNodeSchema & ITreeTagNodeSchemaMethods)[];
					}>('children');
					data.children = children.map((child) => child.toData());
				}
				return data;
			},
		},
		timestamps: true,
		optimisticConcurrency: true,
	}
);

export default model<ITreeTagNodeSchema, TreeTagNodeModelType>(
	'TreeTagNode',
	TreeTagNodeSchema,
	'tags'
);
