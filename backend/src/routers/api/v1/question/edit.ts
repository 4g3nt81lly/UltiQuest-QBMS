import { StatusCodes } from 'http-status-codes';
import { validate } from 'jsonschema';
import mongoose from 'mongoose';
import { InternalServerError } from '~/errors/api';
import { InvalidRequestError } from '~/errors/rest';
import editQuestionSchema, {
	type EditQuestionPayload,
} from '~/schemas/question/edit-question.schema';
import type {
	IQuestion,
	IQuestionSchema,
	IQuestionSchemaMethods,
} from '~/schemas/question/Question';
import Question from '~/schemas/question/Question';
import TreeTagNode, {
	type ITreeTagNodeSchema,
	type ITreeTagNodeSchemaMethods,
} from '~/schemas/tag/TreeTagNode';
import type { RouterRequestHandler } from '~/types/rest';
import type { Nullable } from '~/types/utility';
import { isPresent } from '~/utils/validation';

const handleEditQuestion: RouterRequestHandler<
	Nullable<IQuestion>,
	{ questionId: string },
	EditQuestionPayload,
	any,
	any,
	{ question: IQuestionSchema & IQuestionSchemaMethods }
> = async (request, response) => {
	const { valid } = validate(request.body, editQuestionSchema);
	if (!valid) {
		throw new InvalidRequestError('Invalid question edit payload.');
	}
	const editPayload = request.body;
	let question = response.locals.question;

	let shouldUpdate = false;
	const updateQuery: Record<string, any> = {};
	for (const [key, value] of Object.entries(editPayload)) {
		if (key !== 'treeTags' && isPresent(value)) {
			updateQuery[key] = value;
			shouldUpdate = true;
		}
	}
	let newSelectedTreeTags: (ITreeTagNodeSchema & ITreeTagNodeSchemaMethods)[];
	if (isPresent(editPayload.treeTags) && editPayload.treeTags.length > 0) {
		newSelectedTreeTags = await TreeTagNode.find({
			course: question.course,
			$or: [
				{ _id: { $in: editPayload.treeTags } },
				{ name: { $in: editPayload.treeTags } },
			],
		});
		const treeTagsIdToName = new Map<string, string>();
		const treeTagsNameToId = new Map<string, string>();
		for (const newSelectedTreeTag of newSelectedTreeTags) {
			const id = newSelectedTreeTag._id.toHexString();
			const name = newSelectedTreeTag.name;
			treeTagsIdToName.set(id, name);
			treeTagsNameToId.set(name, id);
		}
		for (const treeTag of editPayload.treeTags) {
			if (
				typeof treeTagsIdToName.get(treeTag) !== 'string' &&
				typeof treeTagsNameToId.get(treeTag) !== 'string'
			) {
				throw new InvalidRequestError(
					`No tree tag was found with name or ID "${treeTag}".`
				);
			}
		}
		const newTreeTagIds = newSelectedTreeTags.map((treeTag) => treeTag._id);
		updateQuery.treeTags = newTreeTagIds;
		shouldUpdate = true;
	}
	if (!shouldUpdate) {
		response.status(StatusCodes.OK);
		return null;
	}
	let updatedQuestion;
	try {
		updatedQuestion = await Question.findByIdAndUpdate(question._id, updateQuery, {
			runValidators: true,
			new: true,
		}).populate('treeTags');
	} catch (error) {
		console.error(`Failed to update question with ID "${question._id}":`, error);
		if (error instanceof mongoose.Error.ValidationError) {
			throw new InvalidRequestError(error.message);
		}
		throw new InternalServerError();
	}
	if (!updatedQuestion) {
		throw new InternalServerError();
	}
	try {
		return updatedQuestion.toData();
	} catch (error) {
		console.error('Failed to convert question to data:', error);
		throw new InternalServerError();
	}
};

export default handleEditQuestion;
