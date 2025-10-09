import { Schema, type Model } from 'mongoose';
import type { ISendableSchema } from '../SchemaTypes';

export interface ITreeTagMetadata {}

export interface ITreeTagMetadataSchema {}

export interface ITreeTagMetadataMethods extends ISendableSchema<ITreeTagMetadata> {}

type TreeTagMetadataModelType = Model<
	ITreeTagMetadataSchema,
	{},
	ITreeTagMetadataMethods
>;

export default new Schema<
	ITreeTagMetadata,
	TreeTagMetadataModelType,
	ITreeTagMetadataMethods
>(
	{},
	{
		methods: {
			toData() {
				return {};
			},
		},
		_id: false,
		versionKey: false,
	}
);
