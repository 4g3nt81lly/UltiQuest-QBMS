import { Schema, model } from 'mongoose';
import QuestionSchema, {
	IQuestion,
	IQuestionSchema,
	IQuestionSchemaMethods,
	QuestionModelType,
	QuestionType,
} from './Question';
import Constants from '~/shared/constants';

export interface IPLQuestion extends IQuestion {
	readonly type: QuestionType.PRAIRIELEARN;
	readonly topic: string;
	readonly content: string;
}

export interface IPLQuestionSchema extends IQuestionSchema {
	type: QuestionType.PRAIRIELEARN;
	topic: string;
	content: string;
}

interface IPLQuestionSchemaMethods extends IQuestionSchemaMethods {}

type PLQuestionModelType = QuestionModelType<IPLQuestionSchema, IPLQuestionSchemaMethods>;

const PLQuestionSchema = new Schema<
	IPLQuestionSchema,
	PLQuestionModelType,
	IPLQuestionSchemaMethods
>(
	{
		...(QuestionSchema.obj as any),
		type: {
			type: Number,
			cast: 'Invalid type: PL question type',
			enum: {
				values: [QuestionType.PRAIRIELEARN],
				message: 'Invalid PL question type ({VALUE}).',
			},
			required: [true, 'A PL question type is required.'],
			default: QuestionType.PRAIRIELEARN,
		},
		topic: {
			type: String,
			cast: 'Invalid type: PL question topic',
			required: [true, 'A PL question topic is required.'],
			minLength: [1, 'PL question topic must not be empty.'],
			maxLength: [
				Constants.PLQUESTION_TOPIC_MAX_LENGTH,
				`PL question topic must not be longer than ${Constants.PLQUESTION_TOPIC_MAX_LENGTH} characters.`,
			],
		},
		content: {
			type: String,
			cast: 'Invalid type: PL question content',
			required: [true, 'A PL question cached content is required.'],
			default: '',
		},
	},
	{
		...(QuestionSchema.options as any),
	}
);

export default model<IPLQuestionSchema, PLQuestionModelType>(
	'PLQuestion',
	PLQuestionSchema,
	'questions'
);
