import { validate } from 'jsonschema';
import mongoose, { Types } from 'mongoose';
import { InternalServerError, NotFoundError } from '~/errors/api';
import { InvalidRequestError } from '~/errors/rest';
import Course from '~/schemas/course/Course';
import type { ICourseTagTreeNodeSchema } from '~/schemas/course/CourseTagTree';
import type {
	EditCoursePayload,
	EditTreeTagNodePayload,
	NewTreeTagNodePayload,
	TagTreeEditPayload,
} from '~/schemas/course/edit-course.schema';
import editCourseSchema from '~/schemas/course/edit-course.schema';
import TreeTagNode, { type ITreeTagNode } from '~/schemas/tag/TreeTagNode';
import type { AuthUserInfo } from '~/types/auth';
import type { RouterRequestHandler } from '~/types/rest';
import { isPresent } from '~/utils/validation';

function isNewTreeTagNode(node: TagTreeEditPayload): node is NewTreeTagNodePayload {
	return !isPresent((node as any).id);
}

function flattenNewTagTree(
	nodeList: TagTreeEditPayload[],
	newTreeTags: Record<NewTreeTagNodePayload['name'], NewTreeTagNodePayload>,
	treeTagEdits: Record<EditTreeTagNodePayload['id'], EditTreeTagNodePayload>
) {
	// Iterative depth-first traversal
	while (nodeList.length > 0) {
		const node = nodeList.pop()!;
		if (isNewTreeTagNode(node)) {
			const newNodePayload = node as NewTreeTagNodePayload;
			newTreeTags[newNodePayload.name] = newNodePayload;
		} else {
			// Existing tree tag node
			const existingNodePayload = node as EditTreeTagNodePayload;
			// Mark for edit only if at least one of name/description/metadata is provided
			const { name, description, metadata } = existingNodePayload;
			if (isPresent(name) || isPresent(description) || isPresent(metadata)) {
				treeTagEdits[existingNodePayload.id] = existingNodePayload;
			}
		}
		nodeList.push(...node.children);
	}
}

function constructTagTree(
	nodeList: TagTreeEditPayload[],
	newTreeTagIds: Record<NewTreeTagNodePayload['name'], Types.ObjectId>
): ICourseTagTreeNodeSchema {
	const sentinelNode: ICourseTagTreeNodeSchema = {
		node: new Types.ObjectId(),
		children: [],
	};
	const parentNodeList = [sentinelNode];

	while (nodeList.length > 0) {
		const node = nodeList.pop()!;
		const parentNode = parentNodeList.pop()!;
		let newNode: ICourseTagTreeNodeSchema = {
			node: isNewTreeTagNode(node)
				? newTreeTagIds[node.name]
				: new Types.ObjectId(node.id),
			children: [],
		};
		parentNode.children.push(newNode);
		for (const childNode of node.children) {
			nodeList.push(childNode);
			parentNodeList.push(newNode);
		}
	}

	return sentinelNode.children[0];
}

const handleEditCourse: RouterRequestHandler<
	'OK',
	{ courseId: string },
	EditCoursePayload
> = async (request, response) => {
	const { courseId } = request.params;
	const { id: userId }: AuthUserInfo = response.locals.user;

	// Validate edit payload
	const { valid } = validate(request.body, editCourseSchema);
	if (!valid) {
		throw new InvalidRequestError('Invalid edit payload.');
	}
	const editPayload = request.body;

	const tagTree = editPayload.tagTree;
	const newTreeTags: Record<NewTreeTagNodePayload['name'], NewTreeTagNodePayload> = {};
	const treeTagEdits: Record<EditTreeTagNodePayload['id'], EditTreeTagNodePayload> = {};
	if (tagTree) {
		flattenNewTagTree([tagTree], newTreeTags, treeTagEdits);
	}
	const newTreeTagArray = Object.values(newTreeTags);
	const treeTagEditsArray = Object.values(treeTagEdits);

	// No new tree tags should have the same name as the updated names
	if (
		newTreeTagArray.length > 0 &&
		treeTagEditsArray.some((treeTagEdit) => newTreeTags[treeTagEdit.name!])
	) {
		throw new InvalidRequestError('Duplicate new tree tag names.');
	}

	// No new tree tags should have the same name as the existing ones
	if (
		await TreeTagNode.exists({
			course: courseId,
			name: { $in: newTreeTagArray.map((newTreeTag) => newTreeTag.name) },
		})
	) {
		throw new InvalidRequestError('Duplicate new tree tag names.');
	}

	let updatedCourse;
	try {
		updatedCourse = await mongoose.connection.transaction(async function (session) {
			// A new name to new ID mapping
			const newTreeTagIds: Record<NewTreeTagNodePayload['name'], Types.ObjectId> = {};
			if (newTreeTags) {
				// Create new tree tag nodes before updating course tag tree
				const newTreeTagDocuments = newTreeTagArray.map((newTreeTag) => {
					const treeTag: Record<string, any> = {
						course: courseId,
						name: newTreeTag.name,
					};
					if (newTreeTag.description) {
						treeTag.description = newTreeTag.description;
					}
					if (newTreeTag.metadata) {
						treeTag.metadata = newTreeTag.metadata;
					}
					return treeTag;
				});
				const newTreeTags = await TreeTagNode.create(newTreeTagDocuments, {
					ordered: true,
					session,
				});
				for (const newTreeTag of newTreeTags) {
					newTreeTagIds[newTreeTag.name] = newTreeTag._id;
				}
			}
			// Update existing tag tree nodes
			for (const treeTagEdit of treeTagEditsArray) {
				const { id, name: newName, description: newDescription, metadata } = treeTagEdit;
				const updateDocument: Partial<ITreeTagNode> = {
					metadata: metadata ?? {},
				};
				if (isPresent(newName)) {
					updateDocument.name = newName;
				}
				if (isPresent(newDescription)) {
					updateDocument.description = newDescription;
				}
				await TreeTagNode.findOneAndUpdate(
					{ _id: id, course: courseId },
					updateDocument,
					{
						runValidators: true,
						session,
					}
				);
			}
			// Update course details
			const { name: newName, description: newDescription } = editPayload;
			const courseUpdate: Record<string, any> = {
				$set: {},
			};
			if (isPresent(newName)) {
				courseUpdate.$set.name = newName;
			}
			if (isPresent(newDescription)) {
				courseUpdate.$set.description = newDescription;
			}
			if (tagTree) {
				courseUpdate.$set.tagTree = constructTagTree([tagTree], newTreeTagIds);
			} else if (tagTree === null) {
				courseUpdate.$unset = { tagTree: '' };
			}
			return Course.findOneAndUpdate({ _id: courseId, users: userId }, courseUpdate, {
				runValidators: true,
				session,
				new: true,
			}).exec();
		});
	} catch (error) {
		console.error('Failed to update course details:', error);
		throw new InternalServerError();
	}
	if (updatedCourse === null) {
		throw new NotFoundError('No course was updated.');
	}
	return 'OK' as const;
};

export default handleEditCourse;
