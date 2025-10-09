import { model, Schema, Types, type Model } from 'mongoose';
import Constants from '~/shared/Constants';
import type {
	IQuestion,
	IQuestionSchema,
	IQuestionSchemaMethods,
} from '../question/Question';
import type { ISendableSchema, ITimestamped, ITimestampedSchema } from '../SchemaTypes';
import type {
	ITreeTagNode,
	ITreeTagNodeSchema,
	ITreeTagNodeSchemaMethods,
} from '../tag/TreeTagNode';
import type { IUser, IUserSchema, IUserSchemaMethods } from '../user/User';

export interface ICourse extends ITimestamped {
	id: string;
	name: string;
	description: string;
	readme: string;
	users?: IUser[];
	tagTree?: ITreeTagNode;
	questions?: IQuestion[];
}

export interface ICourseSchema extends ITimestampedSchema {
	readonly _id: Types.ObjectId;
	name: string;
	description: string;
	readme: string;
	users: Types.ObjectId[];
	tagTree?: Types.ObjectId;
}

export interface ICourseSchemaVirtuals {
	questions: IQuestionSchema[];
}

export interface ICourseSchemaMethods extends ISendableSchema<ICourse> {}

type CourseModelType = Model<
	ICourseSchema,
	{},
	ICourseSchemaMethods,
	ICourseSchemaVirtuals
>;

const CourseSchema = new Schema<
	ICourseSchema,
	CourseModelType,
	ICourseSchemaMethods,
	{},
	ICourseSchemaVirtuals
>(
	{
		name: {
			type: String,
			cast: 'Invalid type: name',
			required: [true, 'A course must have a name.'],
			trim: true,
			minLength: [1, 'Course name must not be empty.'],
			maxLength: [
				Constants.COURSE_NAME_MAX_LENGTH,
				`Course name must not be longer than ${Constants.COURSE_NAME_MAX_LENGTH} characters.`,
			],
		},
		description: {
			type: String,
			cast: 'Invalid type: description',
			required: [true, 'A course must have a description.'],
			default: '',
			trim: true,
			maxLength: [
				Constants.COURSE_DESCRIPTION_MAX_LENGTH,
				`Course description must not be longer than ${Constants.COURSE_DESCRIPTION_MAX_LENGTH} characters.`,
			],
		},
		readme: {
			type: String,
			cast: 'Invalid type: README',
			required: [true, 'A course must have README content.'],
			default: '',
			trim: true,
		},
		users: {
			type: [
				{
					type: Schema.Types.ObjectId,
					ref: 'User',
				},
			],
			required: [true, 'User list is required.'],
			validate: {
				validator(value: any[]) {
					return value.length > 0;
				},
				message: 'Question user list must not be empty.',
			},
		},
		tagTree: {
			type: Schema.Types.ObjectId,
			ref: 'TreeTagNode',
			cast: 'Invalid type: tag tree',
		},
	},
	{
		virtuals: {
			questions: {
				options: {
					ref: 'Question',
					foreignField: 'course',
					localField: '_id',
				},
			},
		},
		methods: {
			toData(): ICourse {
				const course: ICourse = {
					id: this._id.toHexString(),
					name: this.name,
					description: this.description,
					readme: this.readme,
					createdAt: this.createdAt,
					updatedAt: this.updatedAt,
				};
				if (this.populated('users')) {
					const { users } = this.$assertPopulated<{
						users: (IUserSchema & IUserSchemaMethods)[];
					}>('users');
					course.users = users.map((user) => user.toData());
				}
				if (this.populated('questions')) {
					const { questions } = this.$assertPopulated<{
						questions: (IQuestionSchema & IQuestionSchemaMethods)[];
					}>('questions');
					course.questions = questions.map((question) => question.toData());
				}
				if (this.populated('tagTree')) {
					const { tagTree } = this.$assertPopulated<{
						tagTree: ITreeTagNodeSchema & ITreeTagNodeSchemaMethods;
					}>('tagTree');
					course.tagTree = tagTree.toData();
				}
				return course;
			},
		},
		timestamps: true,
		optimisticConcurrency: true,
	}
);

export default model<ICourseSchema, CourseModelType>('Course', CourseSchema, 'courses');
