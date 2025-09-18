import axios from 'axios';
import { StatusCodes } from 'http-status-codes';
import { validate } from 'jsonschema';
import mongoose from 'mongoose';
import { InternalServerError, NotFoundError } from '~/errors/api';
import { InvalidRequestError, RequestTimeoutError } from '~/errors/rest';
import aiTaggerDataSchema from '~/schemas/question/ai-tagger-data.schema.json';
import Question from '~/schemas/question/Question';
import type IQuestionTreeTag from '~/schemas/question/QuestionTreeTag';
import type { IQuestionTreeTagNode } from '~/schemas/question/QuestionTreeTag';
import Constants from '~/shared/Constants';
import { AI_QUESTION_TAGGER_URI } from '~/shared/Environment';
import type { RouterRequestHandler } from '~/types/rest';
import type { Nullable, Optional } from '~/types/utility';

type AITaggerNode = { [name: string]: AITaggerNode };

function createTreeTagNode(name: string, node: AITaggerNode): IQuestionTreeTagNode {
	return {
		name,
		children: Object.entries(node).map(([childName, childNode]) =>
			createTreeTagNode(childName, childNode)
		),
	};
}

export async function generateTreeTags(
	content: string
): Promise<Optional<Nullable<IQuestionTreeTag[]>>> {
	content = content.trim();
	if (!content) return [];
	try {
		const { data } = await axios.post(
			new URL('tag', AI_QUESTION_TAGGER_URI).href,
			{ question: content }
			// { signal: AbortSignal.timeout(Constants.AI_QUESTION_TAGGER_TIMEOUT_SECONDS * 1000) }
		);
		const { valid: validResponse } = validate(data ?? {}, aiTaggerDataSchema);
		if (!validResponse) return null;

		const { tags: rawTags }: { tags: AITaggerNode } = data;
		return Object.entries(rawTags).map(([name, root]) => ({
			root: createTreeTagNode(name, root),
		}));
	} catch (error) {
		if (axios.isCancel(error)) {
			return undefined;
		} else {
			console.error('Failed to fetch tree tags:', (error as Error).message);
		}
		return null;
	}
}

const handleTagQuestion: RouterRequestHandler<
	Promise<{ tags: IQuestionTreeTag[] }>,
	{ questionId: string }
> = async (request, response) => {
	const { questionId } = request.params;
	let question;
	try {
		question = await Question.findById(questionId);
	} catch (error) {
		if (error instanceof mongoose.Error.CastError) {
			throw new InvalidRequestError('Invalid question ID.');
		}
		throw new InternalServerError();
	}
	if (question === null) {
		throw new NotFoundError(`No question with ID ${questionId} was found.`);
	}
	const treeTags = await generateTreeTags(question?.content);
	if (treeTags === undefined) {
		throw new RequestTimeoutError(
			`${Constants.AI_QUESTION_TAGGER_TIMEOUT_SECONDS}s`,
			'AI question tagging timed out ({TIMEOUT}).'
		);
	} else if (treeTags === null) {
		throw new InternalServerError('The AI tagger has encountered an unexpected error.');
	}
	try {
		const stringifiedTreeTags = treeTags.map((treeTag) => JSON.stringify(treeTag));
		question = await Question.findByIdAndUpdate(
			questionId,
			{ $set: { treeTags: stringifiedTreeTags } },
			{ runValidators: true }
		);
	} catch (error) {
		if (error instanceof mongoose.Error.ValidationError) {
			const treeTagsError = error.errors['treeTags'];
			if (treeTagsError) {
				throw new InternalServerError(
					`An unexpected error occurred while validating tree tags: ${treeTagsError.message}`
				);
			}
			throw new InvalidRequestError(`Invalid imported question data: ${error.message}`);
		}
		throw new InternalServerError('An unexpected error occurred when updating tags.');
	}
	response.status(StatusCodes.OK);
	return { tags: treeTags };
};

export default handleTagQuestion;
