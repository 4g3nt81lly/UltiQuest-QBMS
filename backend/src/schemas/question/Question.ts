import { model, Schema, Types, type Model } from 'mongoose';
import Constants from '~/shared/Constants';
import { validateQuestionMetadata } from '~/utils/validation';
import type { ISendableSchema, ITimestamped, ITimestampedSchema } from '../SchemaTypes';
import type {
	ITreeTagNode,
	ITreeTagNodeSchema,
	ITreeTagNodeSchemaMethods,
} from '../tag/TreeTagNode';

// This schema should be in sync with question.schema.json

export enum QuestionSourceType {
	PRAIRIELEARN = 0,
}

export enum QuestionContentType {
	TEXT = 0,
	MARKDOWN = 1,
	HTML = 2,
}

export interface IQuestion extends ITimestamped {
	id: string;
	course: string;
	title: string;
	description: string;
	contentType: QuestionContentType;
	content: string;
	source: QuestionSourceType;
	plainTags: string[];
	treeTags: ITreeTagNode[];
	metadata: any;
}

export interface IQuestionSchema extends ITimestampedSchema {
	readonly _id: Types.ObjectId;
	course: Types.ObjectId;
	title: string;
	description: string;
	contentType: QuestionContentType;
	content: string;
	source: QuestionSourceType;
	plainTags: string[];
	treeTags: Types.ObjectId[];
	metadata: string; // TODO: Use subdocument instead of JSON string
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
		plainTags: {
			type: [String],
			cast: 'Invalid type: question plain tags',
			required: [true, 'A list of source tags is required.'],
			default: () => [],
		},
		treeTags: {
			type: [
				{
					type: Schema.Types.ObjectId,
					ref: 'TreeTagNode',
				},
			],
			cast: 'Invalid type: question tree tags',
			required: [true, 'A list of tree tags is required.'],
			default: () => [],
		},
		metadata: {
			type: String,
			cast: 'Invalid type: question metadata',
			required: [true, 'Question metadata is required.'],
			validate: {
				validator(value) {
					return validateQuestionMetadata.call(this, value, this.source);
				},
				message: 'Invalid question metadata object.',
			},
			default: '{}',
		},
	},
	{
		methods: {
			toData() {
				const data: IQuestion = {
					id: this._id.toHexString(),
					course: this.course.toHexString(),
					title: this.title,
					description: this.description,
					contentType: this.contentType,
					content: this.content,
					source: this.source,
					plainTags: this.plainTags,
					treeTags: [],
					metadata: JSON.parse(this.metadata),
					createdAt: this.createdAt,
					updatedAt: this.updatedAt,
				};
				if (this.populated('treeTags')) {
					const { treeTags } = this.$assertPopulated<{
						treeTags: (ITreeTagNodeSchema & ITreeTagNodeSchemaMethods)[];
					}>('treeTags');
					data.treeTags = treeTags.map((treeTag) => treeTag.toData());
				}
				return data;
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
