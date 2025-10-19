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
import type { ITreeTagMetadata } from '~/schemas/tag/TreeTagMetadata';
import TreeTagNode, { type ITreeTagNode } from '~/schemas/tag/TreeTagNode';
import type { AuthUserInfo } from '~/types/auth';
import type { RouterRequestHandler } from '~/types/rest';
import type { Nullable } from '~/types/utility';
import { isPresent } from '~/utils/validation';

const handleEditCourse: RouterRequestHandler<
	Record<string, ITreeTagNode>,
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
	const { newTreeTags, treeTagEdits } = getFlatNewTagTreeMaps(courseId, tagTree);

	// No new tree tags should have the same name as the existing tree tags
	if (
		await TreeTagNode.exists({
			course: courseId,
			name: { $in: Array.from(newTreeTags.keys()) },
		})
	) {
		throw new InvalidRequestError('Duplicate new tree tag names.');
	}

	let updatedCourse;
	const newTreeTagNodes = new Map<NewTreeTagNodePayload['name'], ITreeTagNode>();
	try {
		updatedCourse = await mongoose.connection.transaction(async function (session) {
			if (newTreeTags) {
				// Create new tree tag nodes before updating course tag tree
				await TreeTagNode.create(Array.from(newTreeTags.values()), {
					ordered: true,
					session,
				}).then((newTreeTags) => {
					for (const newTreeTag of newTreeTags) {
						newTreeTagNodes.set(newTreeTag.name, newTreeTag.toData());
					}
				});
			}
			// Update existing tag tree nodes
			for (const treeTagEdit of treeTagEdits) {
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
			const courseUpdates: Record<string, any> = {
				$set: {},
			};
			if (isPresent(newName)) {
				courseUpdates.$set.name = newName;
			}
			if (isPresent(newDescription)) {
				courseUpdates.$set.description = newDescription;
			}
			if (tagTree) {
				courseUpdates.$set.tagTree = constructTagTree(tagTree, newTreeTagNodes);
			} else if (tagTree === null) {
				courseUpdates.$unset = { tagTree: '' };
			}
			return Course.findOneAndUpdate({ _id: courseId, users: userId }, courseUpdates, {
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
	return Object.fromEntries(newTreeTagNodes);
};

function isNewTreeTagNode(node: TagTreeEditPayload): node is NewTreeTagNodePayload {
	return !isPresent((node as any).id);
}

type NewTreeTagNodeDocument = {
	course: string;
	name: string;
	description?: string;
	metadata?: ITreeTagMetadata;
};

function getFlatNewTagTreeMaps(
	courseId: string,
	tagTreePayload?: Nullable<TagTreeEditPayload>
) {
	const newTreeTags: Map<NewTreeTagNodePayload['name'], NewTreeTagNodeDocument> =
		new Map();
	const treeTagEdits: EditTreeTagNodePayload[] = [];
	if (isPresent(tagTreePayload)) {
		// Iterative depth-first traversal
		const nodeList = [tagTreePayload];

		while (nodeList.length > 0) {
			const node = nodeList.pop()!;
			if (isNewTreeTagNode(node)) {
				// No two new tree tag nodes can have the same name
				if (newTreeTags.has(node.name)) {
					throw new InvalidRequestError('Duplicate new tree tag names.');
				}
				const treeTagDocument: NewTreeTagNodeDocument = {
					course: courseId,
					name: node.name,
				};
				if (node.description) {
					treeTagDocument.description = node.description;
				}
				if (node.metadata) {
					treeTagDocument.metadata = node.metadata;
				}
				newTreeTags.set(node.name, treeTagDocument);
			} else {
				// Existing tree tag node
				// Mark for edit only if at least one of name/description/metadata is provided
				const { name, description, metadata } = node;
				if (isPresent(name) || isPresent(description) || isPresent(metadata)) {
					treeTagEdits.push(node);
				}
			}
			nodeList.push(...node.children);
		}
	}

	// No new tree tags should have the same name as the updated names
	if (
		newTreeTags.size > 0 &&
		treeTagEdits.some(
			(treeTagEdit) => treeTagEdit.name && newTreeTags.has(treeTagEdit.name)
		)
	) {
		throw new InvalidRequestError('Duplicate new tree tag names.');
	}

	return { newTreeTags, treeTagEdits };
}

function constructTagTree(
	tagTree: TagTreeEditPayload,
	newTreeTagNodes: Map<NewTreeTagNodePayload['name'], ITreeTagNode>
): ICourseTagTreeNodeSchema {
	const sentinelNode: ICourseTagTreeNodeSchema = {
		node: new Types.ObjectId(),
		children: [],
	};
	const parentNodeList = [sentinelNode];

	const nodeList = [tagTree];
	while (nodeList.length > 0) {
		const node = nodeList.pop()!;
		const parentNode = parentNodeList.pop()!;
		let newNode: ICourseTagTreeNodeSchema = {
			node: new Types.ObjectId(
				isNewTreeTagNode(node) ? newTreeTagNodes.get(node.name)!.id : node.id
			),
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

export default handleEditCourse;
