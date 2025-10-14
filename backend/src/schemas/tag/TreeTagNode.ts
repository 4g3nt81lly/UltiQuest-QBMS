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
	metadata: ITreeTagMetadata;
}

export interface ITreeTagNodeSchema extends ITimestampedSchema {
	readonly _id: Types.ObjectId;
	readonly course: Types.ObjectId;
	name: string;
	description: string;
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
		course: {
			type: Schema.Types.ObjectId,
			ref: 'Course',
			cast: 'Invalid type: course',
			required: [true, 'A tree tag must belong to a course.'],
		},
		name: {
			type: String,
			cast: 'Invalid type: name',
			required: [true, 'A tree tag must have a name.'],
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
		metadata: {
			type: TreeTagMetadataSchema,
			required: [true, 'Tree tag metadata is required.'],
			default: () => ({}),
		},
	},
	{
		methods: {
			toData() {
				return {
					id: this._id.toHexString(),
					name: this.name,
					description: this.description,
					metadata: this.metadata,
					createdAt: this.createdAt,
					updatedAt: this.updatedAt,
				};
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
