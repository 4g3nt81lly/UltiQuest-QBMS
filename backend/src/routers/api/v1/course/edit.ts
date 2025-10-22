import { StatusCodes } from 'http-status-codes';
import { validate } from 'jsonschema';
import mongoose, { Types, type ClientSession, type Document } from 'mongoose';
import { APIError, InternalServerError } from '~/errors/api';
import { InvalidRequestError } from '~/errors/rest';
import {
	type ICourse,
	type ICourseSchema,
	type ICourseSchemaMethods,
	type ICourseSchemaVirtuals,
} from '~/schemas/course/Course';
import type { ICourseTagTreeNodeSchema } from '~/schemas/course/CourseTagTree';
import type {
	EditCoursePayload,
	NewTreeTagNodePayload,
	TagTreeDeletePayload,
	TagTreeInsertPayload,
	TagTreeReplacePayload,
	TagTreeUpdatePayload,
	UpdatedTagTreePayload,
} from '~/schemas/course/edit-course.schema';
import editCourseSchema from '~/schemas/course/edit-course.schema';
import TreeTagNode, { type ITreeTagNode } from '~/schemas/tag/TreeTagNode';
import type { AuthUserInfo } from '~/types/auth';
import type { RouterRequestHandler } from '~/types/rest';
import type { Optional } from '~/types/utility';
import { printRawTagTree } from '~/utils/helpers';
import { isPresent } from '~/utils/validation';

const handleEditCourse: RouterRequestHandler<
	ICourse,
	{ courseId: string },
	EditCoursePayload,
	{},
	{},
	{
		user: AuthUserInfo;
		course: Document<unknown, {}, ICourseSchema, ICourseSchemaVirtuals> &
			ICourseSchema &
			ICourseSchemaVirtuals &
			ICourseSchemaMethods;
	}
> = async (request, response) => {
	// Validate edit payload
	const { valid } = validate(request.body, editCourseSchema);
	if (!valid) {
		throw new InvalidRequestError('Invalid course edit payload.');
	}
	const editPayload = request.body;

	const course = response.locals.course;
	if (isPresent(editPayload.name)) {
		course.name = editPayload.name;
	}
	if (isPresent(editPayload.description)) {
		course.description = editPayload.description;
	}

	const tagTreePayload = editPayload.tagTree;
	try {
		await mongoose.connection.transaction(async function (session) {
			if (tagTreePayload) {
				let tagTreeUpdator;
				switch (tagTreePayload?.action) {
					case 'insert':
						tagTreeUpdator = await handleTagTreeInsert(course, tagTreePayload);
						break;
					case 'delete':
						tagTreeUpdator = handleTagTreeDelete(course, tagTreePayload);
						break;
					case 'update':
						tagTreeUpdator = await handleTagTreeUpdate(course, tagTreePayload);
						break;
					case 'replace':
						tagTreeUpdator = handleTagTreeReplace(course, tagTreePayload);
						break;
				}
				await tagTreeUpdator(session);
			}
			return course.save({ session });
		});
	} catch (error) {
		if (error instanceof APIError) {
			throw error;
		}
		console.error('Failed to update course details:', error);
		throw new InternalServerError();
	}
	try {
		response.status(StatusCodes.OK);
		return course.toData(await course.getTagTree());
	} catch {
		throw new InternalServerError();
	}
};

async function handleTagTreeInsert(
	course: ICourseSchema & ICourseSchemaMethods,
	payload: TagTreeInsertPayload
) {
	if (course.tagTree && !payload.parent) {
		// Tag tree exists, parent cannot be absent
		throw new InvalidRequestError('Missing parent ID.');
	}
	// 1. Get unique existing tree tag names and check if parent exists, unless tag tree DNE
	let parentExists = !course.tagTree;
	const existingTagNames = new Set<string>();
	const existingTreeTagNodes = await course.getTreeTagNodesMap();
	for (const treeTagNode of existingTreeTagNodes.values()) {
		existingTagNames.add(treeTagNode.name);
		if (treeTagNode.id === payload.parent) {
			parentExists = true;
		}
	}
	if (!parentExists) {
		throw new InvalidRequestError(`No tree tag with ID ${payload.parent} found.`);
	}

	// 2. Flatten subtree payload and check for duplicate names
	const newTagNames = new Set<string>();
	const newTreeTagNodeDocuments = [{ ...payload.subtree, course: course._id }];
	for (let index = 0; index < newTreeTagNodeDocuments.length; index++) {
		const newTreeTagPayload = newTreeTagNodeDocuments[index];
		if (existingTagNames.has(newTreeTagPayload.name)) {
			throw new InvalidRequestError(
				`Tag name "${newTreeTagPayload.name}" already exists in the tree.`
			);
		}
		if (newTagNames.has(newTreeTagPayload.name)) {
			throw new InvalidRequestError(`Duplicate tag name "${newTreeTagPayload.name}".`);
		}
		newTagNames.add(newTreeTagPayload.name);

		for (const childTreeTagPayload of newTreeTagPayload.children ?? []) {
			newTreeTagNodeDocuments.push({
				...childTreeTagPayload,
				course: course._id,
			});
		}
	}

	return async (session: ClientSession) => {
		// 3. Upsert the new tags
		const newTreeTagNodes = new Map<NewTreeTagNodePayload['name'], ITreeTagNode>();
		await TreeTagNode.create(newTreeTagNodeDocuments, {
			ordered: true,
			session,
		}).then((updatedTreeTagNodes) => {
			for (const updatedTreeTagNode of updatedTreeTagNodes) {
				newTreeTagNodes.set(updatedTreeTagNode.name, updatedTreeTagNode.toData());
			}
		});
		// 4. Update tag tree subdocument field
		course.tagTree = constructNewTagTree(course.tagTree, payload, newTreeTagNodes);
	};
}

function constructNewTagTree(
	tagTree: Optional<ICourseTagTreeNodeSchema>,
	insertPayload: TagTreeInsertPayload,
	newTreeTagNodes: Map<ITreeTagNode['name'], ITreeTagNode>
): ICourseTagTreeNodeSchema {
	// Construct new subtree
	const subtreeSentinelNode: ICourseTagTreeNodeSchema = {
		node: new Types.ObjectId(),
		children: [],
	};
	const parentNewNodeList = [subtreeSentinelNode];
	const subtreeNodeList = [insertPayload.subtree];
	for (let index = 0; index < subtreeNodeList.length; index++) {
		const subtreeNode = subtreeNodeList[index];
		const parentNewNode = parentNewNodeList[index];
		let newTagTreeNode: ICourseTagTreeNodeSchema = {
			node: new Types.ObjectId(newTreeTagNodes.get(subtreeNode.name)!.id),
			children: [],
		};
		parentNewNode.children.push(newTagTreeNode);

		for (const childNewNode of subtreeNode.children ?? []) {
			subtreeNodeList.push(childNewNode);
			parentNewNodeList.push(newTagTreeNode);
		}
	}
	const subtreeRoot = subtreeSentinelNode.children[0];

	if (tagTree) {
		// Traverse and insert subtree to the specified parent
		const parentId = insertPayload.parent!;
		const tagTreeNodeList = [tagTree];
		for (let index = 0; index < tagTreeNodeList.length; index++) {
			const tagTreeNode = tagTreeNodeList[index];
			if (tagTreeNode.node.equals(parentId)) {
				tagTreeNode.children.push(subtreeRoot);
				break;
			}
			tagTreeNodeList.push(...tagTreeNode.children);
		}
		return tagTree;
	}

	// No existing tag tree, using new subtree root as tag tree root
	return subtreeRoot;
}

function handleTagTreeDelete(
	course: ICourseSchema,
	{ tag, recursive }: TagTreeDeletePayload
) {
	// Do nothing if tag tree
	if (!course.tagTree) return () => {};

	const targetId = tag.id;
	// 1. Check if the target node is the root
	const isDeletingRoot = course.tagTree.node.equals(targetId);
	if (!recursive && isDeletingRoot) {
		// Unless recursive, deleting the root node is not allowed
		throw new InvalidRequestError(
			'Non-recursive removal of the root node of the tag tree is undefined.'
		);
	}

	// 2. Traverse the tag tree and find the target node with the given ID
	//    Once found, if recursive, the subtree rooted at the target node
	//    is removed (and if it is root, then modify the query to unset).
	//    Otherwise, the target node is removed and its parent inherits its
	//    children.
	const targetNodeList: ICourseTagTreeNodeSchema[] = [];

	const tagTreeNodeParents = new Map<string, ICourseTagTreeNodeSchema>();
	const tagTreeNodeList = [course.tagTree];
	for (let index = 0; index < tagTreeNodeList.length; index++) {
		const tagTreeNode = tagTreeNodeList[index];
		if (!tagTreeNode.node.equals(targetId)) {
			for (const childTagTreeNode of tagTreeNode.children) {
				tagTreeNodeList.push(childTagTreeNode);
				tagTreeNodeParents.set(childTagTreeNode.node.toHexString(), tagTreeNode);
			}
			continue;
		}
		const tagTreeNodeParent = tagTreeNodeParents.get(tagTreeNode.node.toHexString());
		if (tagTreeNodeParent) {
			// Deleting a non-root node
			const childIndex = tagTreeNodeParent.children.indexOf(tagTreeNode);
			const inheritedChildren = recursive ? [] : tagTreeNode.children;
			if (childIndex >= 0) {
				// Parent inherits all children of target node
				// childIndex should NEVER be -1 anyways
				tagTreeNodeParent!.children.splice(childIndex, 1, ...inheritedChildren);
			}
			if (!recursive) {
				// Clear children list to avoid recursive removal
				tagTreeNode.children = [];
			}
		} else {
			// Only recursive removal is allowed for root node
		}
		// Register as target for another traversal
		targetNodeList.push(tagTreeNode);
		break;
	}
	printRawTagTree(course.tagTree!);
	if (targetNodeList.length === 0) {
		throw new InvalidRequestError(
			`No node with ID "${targetId}" was found in the tag tree.`
		);
	}
	// 3. Unset tag tree field if target node is root
	if (isDeletingRoot) {
		delete course.tagTree;
	}

	// 3.5 Prepare list of target node IDs for deletion
	const targetNodeIds: string[] = [];
	for (let index = 0; index < targetNodeList.length; index++) {
		const targetNode = targetNodeList[index];
		targetNodeIds.push(targetNode.node.toHexString());
		targetNodeList.push(...targetNode.children);
	}

	return async (session: ClientSession) => {
		// 4. Delete the target nodes
		const deletionResult = await TreeTagNode.deleteMany(
			{ _id: { $in: targetNodeIds }, course: course._id },
			{ session }
		);
		if (deletionResult.deletedCount !== targetNodeIds.length) {
			// Something went horribly wrong
			console.error(
				`Expected ${targetNodeIds} deleted nodes but got ${deletionResult.deletedCount} instead.`
			);
			throw new InternalServerError();
		}
	};
}

async function handleTagTreeUpdate(course: ICourseSchema, { tag }: TagTreeUpdatePayload) {
	let shouldUpdate = false;
	const updateDocument: Record<string, any> = {};
	if (isPresent(tag.name)) {
		// Check if the new tag name already exists
		if (
			await TreeTagNode.exists({
				course: course._id,
				name: tag.name,
				_id: { $ne: tag.id },
			})
		) {
			throw new InvalidRequestError(`Tag name "${tag.name}" already exists in the tree.`);
		}
		updateDocument.name = tag.name;
		shouldUpdate = true;
	}
	if (isPresent(tag.description)) {
		updateDocument.description = tag.description;
		shouldUpdate = true;
	}
	if (isPresent(tag.metadata)) {
		updateDocument.metadata = tag.metadata;
		shouldUpdate = true;
	}
	return async (session: ClientSession) => {
		if (!shouldUpdate) return;
		return TreeTagNode.findOneAndUpdate(
			{ _id: tag.id, course: course._id },
			updateDocument,
			{ runValidators: true, new: true, session }
		);
	};
}

function handleTagTreeReplace(
	course: ICourseSchema,
	{ tree: newTagTreePayload }: TagTreeReplacePayload
) {
	const flattenedNewTagTree = new Map<string, UpdatedTagTreePayload>();
	// 1. Traverse the tag tree payload and construct new tag tree
	const newTagTreeSentinelNode: ICourseTagTreeNodeSchema = {
		node: new Types.ObjectId(),
		children: [],
	};
	const newTagTreeParentNodeList = [newTagTreeSentinelNode];

	const newTagTreeNodePayloadList = [newTagTreePayload];
	for (let index = 0; index < newTagTreeNodePayloadList.length; index++) {
		const nodeUpdatePayload = newTagTreeNodePayloadList[index];
		if (flattenedNewTagTree.has(nodeUpdatePayload.id)) {
			// The same tag should not appear in the tree more than once
			throw new InvalidRequestError('Duplicate tree tag.');
		}
		flattenedNewTagTree.set(nodeUpdatePayload.id, nodeUpdatePayload);

		const newTagTreeParentNode = newTagTreeParentNodeList[index];
		const newTagTreeNode: ICourseTagTreeNodeSchema = {
			node: new Types.ObjectId(nodeUpdatePayload.id),
			children: [],
		};
		newTagTreeParentNode.children.push(newTagTreeNode);

		for (const childNewTagTreeNode of nodeUpdatePayload.children) {
			newTagTreeNodePayloadList.push(childNewTagTreeNode);
			newTagTreeParentNodeList.push(newTagTreeNode);
		}
	}
	// 2. Update tag tree subdocument field
	course.tagTree = newTagTreeSentinelNode.children[0];

	return async (session: ClientSession) => {
		if (!newTagTreePayload) return;
		for (const updatePayload of flattenedNewTagTree.values()) {
			// Use tag tree update handler to avoid code duplication
			const updatedTreeTagNode = await handleTagTreeUpdate(course, {
				action: 'update',
				tag: updatePayload,
			}).then((callback) => callback(session));
			if (updatedTreeTagNode === null) {
				// No document was updated, this is unexpected
				throw new InvalidRequestError(
					`Unable to update tree tag with ID "${updatePayload.id}", does it exist?`
				);
			}
		}
	};
}

export default handleEditCourse;
