import { Schema, type Model, type Types } from 'mongoose';
import type { ITreeTagNode } from '../tag/TreeTagNode';

export interface ICourseTagTreeNode {
	node: ITreeTagNode;
	children: ICourseTagTreeNode[];
}

export interface ICourseTagTreeNodeSchema {
	node: Types.ObjectId;
	children: ICourseTagTreeNodeSchema[];
}

export type ICourseTagTreeNodeMethods = {};

type CourseTagTreeNodeModelType = Model<
	ICourseTagTreeNodeSchema,
	{},
	ICourseTagTreeNodeMethods
>;

const CourseTagTreeNodeSchema = new Schema<
	ICourseTagTreeNode,
	CourseTagTreeNodeModelType,
	ICourseTagTreeNodeMethods
>(
	{
		node: {
			type: Schema.Types.ObjectId,
			ref: 'TreeTagNode',
			cast: 'Invalid type: node',
			required: [true, 'A course tag tree node must have a node attached.'],
		},
	},
	{ _id: false }
);

CourseTagTreeNodeSchema.add({
	children: {
		type: [CourseTagTreeNodeSchema],
		required: [true, 'A course tag tree node must have a list of children.'],
		default: () => [],
	},
});

export default CourseTagTreeNodeSchema;
