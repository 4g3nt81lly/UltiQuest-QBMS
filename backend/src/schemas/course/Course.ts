import { model, Schema, Types, type Document, type Model } from 'mongoose';
import Constants from '~/shared/Constants';
import type { Optional } from '~/types/utility';
import type {
	IQuestion,
	IQuestionSchema,
	IQuestionSchemaMethods,
} from '../question/Question';
import type { ISendableSchema, ITimestamped, ITimestampedSchema } from '../SchemaTypes';
import TreeTagNode, { type ITreeTagNode } from '../tag/TreeTagNode';
import type { IUser, IUserSchema, IUserSchemaMethods } from '../user/User';
import CourseTagTreeNodeSchema, {
	type ICourseTagTreeNode,
	type ICourseTagTreeNodeSchema,
} from './CourseTagTree';

export interface ICourse extends ITimestamped {
	id: string;
	name: string;
	description: string;
	readme: string;
	users?: IUser[];
	tagTree?: ICourseTagTreeNode;
	questions?: IQuestion[];
}

export type ICourseDocument = Document<
	unknown,
	{},
	ICourseSchema,
	ICourseSchemaVirtuals
> &
	ICourseSchema &
	ICourseSchemaVirtuals &
	ICourseSchemaMethods;

export interface ICourseSchema extends ITimestampedSchema {
	readonly _id: Types.ObjectId;
	name: string;
	description: string;
	readme: string;
	users: Types.ObjectId[];
	tagTree?: ICourseTagTreeNodeSchema;
}

export interface ICourseSchemaVirtuals {
	questions: IQuestionSchema[];
}

export interface ICourseSchemaMethods extends ISendableSchema<ICourse> {
	toData(tagTree?: ICourseTagTreeNode): ICourse;
	getTreeTagNodesMap(): Promise<Map<ITreeTagNode['id'], ITreeTagNode>>;
	getTagTree(): Promise<Optional<ICourseTagTreeNode>>;
}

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
			type: CourseTagTreeNodeSchema,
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
			toData(tagTree?: ICourseTagTreeNode): ICourse {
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
				if (tagTree) {
					course.tagTree = tagTree;
				}
				return course;
			},
			async getTreeTagNodesMap() {
				return this.tagTree ? getTreeTagNodesMap(this.tagTree) : new Map();
			},
			async getTagTree() {
				if (!this.tagTree) return undefined;
				return constructPopulatedTagTree(this.tagTree, await this.getTreeTagNodesMap());
			},
		},
		timestamps: true,
		optimisticConcurrency: true,
	}
);

export default model<ICourseSchema, CourseModelType>('Course', CourseSchema, 'courses');

async function getTreeTagNodesMap(rawTagTree: ICourseTagTreeNodeSchema) {
	const treeTagNodeIds: Types.ObjectId[] = [];
	const tagTreeNodeList = [rawTagTree];
	for (let index = 0; index < tagTreeNodeList.length; index++) {
		const tagTreeNode = tagTreeNodeList[index];
		treeTagNodeIds.push(tagTreeNode.node);
		tagTreeNodeList.push(...tagTreeNode.children);
	}
	const treeTagNodes = await TreeTagNode.find({ _id: { $in: treeTagNodeIds } });
	const treeTagNodesMap = new Map<string, ITreeTagNode>();
	for (const treeTagNode of treeTagNodes) {
		treeTagNodesMap.set(treeTagNode._id.toHexString(), treeTagNode.toData());
	}
	return treeTagNodesMap;
}

function constructPopulatedTagTree(
	rawTagTree: ICourseTagTreeNodeSchema,
	treeTagNodes: Map<string, ITreeTagNode>
) {
	const sentinelNode = { children: [] };
	const parentNodeList: ICourseTagTreeNode[] = [sentinelNode as any];

	const tagTreeNodeList = [rawTagTree];
	for (let index = 0; index < tagTreeNodeList.length; index++) {
		const tagTreeNode = tagTreeNodeList[index];
		const parentNode = parentNodeList[index];
		const newNode: ICourseTagTreeNode = {
			node: treeTagNodes.get(tagTreeNode.node.toHexString())!,
			children: [],
		};
		parentNode.children.push(newNode);
		for (const childNode of tagTreeNode.children) {
			tagTreeNodeList.push(childNode);
			parentNodeList.push(newNode);
		}
	}

	return sentinelNode.children[0] as ICourseTagTreeNode;
}
