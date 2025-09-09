import { Schema, type Model, type Types } from 'mongoose';
import type { ISendableSchema } from '../SchemaTypes';
import type { IQuestionSchemaMethods } from './Question';
import Constants from '~/shared/constants';

export interface IQuestionTag {
	readonly id: string;
	readonly name: string;
	readonly description?: string;
}

export interface IQuestionTagSchema {
	readonly _id: Types.ObjectId;
	name: string;
	description?: string;
}

interface IQuestionTagSchemaMethods extends ISendableSchema<IQuestionTag> {}

type QuestionTagModelType = Model<IQuestionTagSchema, {}, IQuestionSchemaMethods>;

export default new Schema<
	IQuestionTagSchema,
	QuestionTagModelType,
	IQuestionTagSchemaMethods
>({
	name: {
		type: String,
		cast: 'Invalid type: question tag name',
		required: [true, 'A question tag must have a name.'],
		trim: true,
		minLength: [1, 'Question tag name must not be empty.'],
		maxLength: [
			Constants.QUESTION_TAG_NAME_MAX_LENGTH,
			`Question tag name must not be longer than ${Constants.QUESTION_TAG_NAME_MAX_LENGTH} characters.`,
		],
	},
	description: {
		type: String,
		cast: 'Invalid type: question tag description',
		trim: true,
		minLength: [1, 'Question tag description must not be empty.'],
		maxLength: [
			Constants.QUESTION_TAG_DESCRIPTION_MAX_LENGTH,
			`Question tag description must not be longer than ${Constants.QUESTION_TAG_DESCRIPTION_MAX_LENGTH} characters.`,
		],
	},
});
