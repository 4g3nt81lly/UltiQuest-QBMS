import { model, Schema, Types, type Model, type ValidatorProps } from 'mongoose';
import Constants from '~/shared/Constants';
import { validateQuestionMetadata, validateQuestionTreeTags } from '~/utils/validation';
import type { ISendableSchema, ITimestamped, ITimestampedSchema } from '../SchemaTypes';
import type IQuestionTreeTag from './QuestionTreeTag';
import plQuestionMetadataSchema from './pl-question-metadata.schema.json';

// QuestionSourceType and QuestionContentType should be in sync with question.schema.json

export enum QuestionSourceType {
	PRAIRIELEARN = 0,
}

export enum QuestionContentType {
	TEXT = 0,
	MARKDOWN = 1,
	HTML = 2,
}

export interface IQuestion extends ITimestamped {
	readonly id: string;
	readonly course: string;
	readonly title: string;
	readonly description: string;
	readonly contentType: QuestionContentType;
	readonly content: string;
	readonly source: QuestionSourceType;
	readonly sourceTags: string[];
	readonly treeTags: IQuestionTreeTag[];
	readonly metadata: string;
}

export interface IQuestionSchema extends ITimestampedSchema {
	readonly _id: Types.ObjectId;
	course: Types.ObjectId;
	title: string;
	description: string;
	contentType: QuestionContentType;
	content: string;
	source: QuestionSourceType;
	sourceTags: string[];
	treeTags: string[];
	metadata: string;
}

export interface IQuestionSchemaMethods extends ISendableSchema<IQuestion> {}

type QuestionModelType = Model<IQuestionSchema, {}, IQuestionSchemaMethods>;

const QuestionSchema = new Schema<
	IQuestionSchema,
	QuestionModelType,
	IQuestionSchemaMethods
>(
	{
		course: {
			type: Schema.Types.ObjectId,
			ref: 'Course',
			cast: 'Invalid type: course',
			required: [true, 'A question must belong to a course.'],
		},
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
		description: {
			type: String,
			cast: 'Invalid type: description',
			required: [true, 'A question must have a description.'],
			default: '',
			trim: true,
			maxLength: [
				Constants.QUESTION_DESCRIPTION_MAX_LENGTH,
				`Question description must not be longer than ${Constants.QUESTION_DESCRIPTION_MAX_LENGTH} characters.`,
			],
		},
		contentType: {
			type: Number,
			cast: 'Invalid type: question content type',
			enum: {
				values: Object.values(QuestionContentType).filter(Number.isInteger),
				message: 'Invalid question content type ({VALUE}).',
			},
			required: [true, 'A question must define a content type.'],
			default: QuestionContentType.TEXT,
		},
		content: {
			type: String,
			cast: 'Invalid type: question content',
			required: [true, 'A question must have some content.'],
			trim: true,
		},
		source: {
			type: Number,
			cast: 'Invalid type: question source',
			enum: {
				values: Object.values(QuestionSourceType).filter(Number.isInteger),
				message: 'Invalid question source ({VALUE}).',
			},
			required: [true, 'A question source is required.'],
		},
		sourceTags: {
			type: [String],
			cast: 'Invalid type: question input tags',
			required: [true, 'A list of source tags is required.'],
			default: () => [],
		},
		treeTags: {
			type: [String],
			required: [true, 'A list of tree tags is required.'],
			validate: {
				validator(value, props) {
					return validateQuestionTreeTags.call(this, value, props!);
				},
				message(props: ValidatorProps) {
					return `Invalid tree tag objects: ${props.reason!.message}`;
				},
				propsParameter: true,
			},
			default: () => [],
		},
		metadata: {
			type: String,
			cast: 'Invalid type: question metadata',
			required: [true, 'Question metadata is required.'],
			validate: {
				validator(value) {
					let schema: any;
					if (this.source === QuestionSourceType.PRAIRIELEARN) {
						schema = plQuestionMetadataSchema;
					}
					return validateQuestionMetadata.call(this, value, schema);
				},
				message: 'Invalid question metadata object.',
			},
			default: '{}',
		},
	},
	{
		methods: {
			toData(): IQuestion {
				return {
					id: this._id.toHexString(),
					course: this.course.toHexString(),
					title: this.title,
					description: this.description,
					contentType: this.contentType,
					content: this.content,
					source: this.source,
					sourceTags: this.sourceTags,
					treeTags: this.treeTags.map((treeTag) => JSON.parse(treeTag)),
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

export default model<IQuestionSchema, QuestionModelType>(
	'Question',
	QuestionSchema,
	'questions'
);
