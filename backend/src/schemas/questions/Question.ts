import { Schema, Types, type Model } from 'mongoose';
import Constants from '~/shared/constants';
import type { ISendableSchema, ITimestamped, ITimestampedSchema } from '../SchemaTypes';
import type { IQuestionTag } from './QuestionTag';

export enum QuestionType {
	PRAIRIELEARN = 0,
}

export interface IQuestion extends ITimestamped {
	readonly id: string;
	readonly title: string;
	readonly type: QuestionType;
	readonly inputTags: string[];
	readonly outputTags: IQuestionTag[];
}

export interface IQuestionSchema extends ITimestampedSchema {
	readonly _id: Types.ObjectId;
	title: string;
	type: QuestionType;
	inputTags: string[];
	outputTags: Types.ObjectId[];
}

export interface IQuestionSchemaMethods extends ISendableSchema<IQuestion> {}

export type QuestionModelType<
	QuestionSchemaType = IQuestionSchema,
	QuestionSchemaMethodsType = IQuestionSchemaMethods,
> = Model<QuestionSchemaType, {}, QuestionSchemaMethodsType>;

export default new Schema<IQuestionSchema, QuestionModelType, IQuestionSchemaMethods>(
	{
		title: {
			type: String,
			cast: 'Invalid type: title',
			required: [true, 'A question must have a title.'],
			trim: true,
			minLength: [1, 'Question title must not be empty.'],
			maxLength: [
				Constants.QUESTION_TITLE_MAX_LENGTH,
				`Question title must not be longer than ${Constants.QUESTION_TITLE_MAX_LENGTH} characters.`,
			],
		},
		type: {
			type: Number,
			cast: 'Invalid type: question type',
			enum: {
				values: Object.values(QuestionType).filter(Number.isInteger),
				message: 'Invalid question type ({VALUE}).',
			},
			required: [true, 'A question type is required.'],
		},
		inputTags: {
			type: [String],
			cast: 'Invalid type: question input tags',
			required: [true, 'An array of question input tags is required.'],
			default: () => [],
		},
		outputTags: {
			type: [
				{
					type: Schema.Types.ObjectId,
					ref: 'QuestionTag',
				},
			],
			required: [true, 'An array of question output tags is required.'],
			default: () => [],
		},
	},
	{
		timestamps: true,
		optimisticConcurrency: true,
	}
);
