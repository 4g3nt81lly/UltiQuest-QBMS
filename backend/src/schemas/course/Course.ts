import { model, Schema, Types, type Model } from 'mongoose';
import Constants from '~/shared/Constants';
import type { ISendableSchema, ITimestampedSchema } from '../SchemaTypes';

export interface ICourse {
	readonly id: string;
	readonly name: string;
	readonly description: string;
	readonly users: string[];
}

export interface ICourseSchema extends ITimestampedSchema {
	readonly _id: Types.ObjectId;
	name: string;
	description: string;
	users: Types.ObjectId[];
}

interface ICourseSchemaVirtuals {
	questions: Types.ObjectId[];
}

interface ICourseSchemaMethods extends ISendableSchema<ICourse> {}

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
		users: {
			type: [
				{
					type: Schema.Types.ObjectId,
					ref: 'User',
				},
			],
			required: [true, 'User list is required.'],
			validate: {
				validator(value: Types.ObjectId[]) {
					return value.length > 0;
				},
				message: 'Question user list must not be empty.',
			},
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
		timestamps: true,
		optimisticConcurrency: true,
	}
);

export default model<ICourseSchema, CourseModelType>('Course', CourseSchema, 'courses');
