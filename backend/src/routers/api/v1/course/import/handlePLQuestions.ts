import fs from 'fs-extra';
import mongoose from 'mongoose';
import { APIError, InternalServerError } from '~/errors/api';
import { InvalidRequestError } from '~/errors/rest';
import Question, {
	QuestionContentType,
	QuestionSourceType,
} from '~/schemas/question/Question';
import type { RouterRequestHandler } from '~/types/rest';
import { generateTreeTags } from '../../question/tag';
import type { ImportHandlerPayload, QuestionImportQuery } from '../import';
import extractQuestionsArchive from './prairielearn/extractArchive';
import getLoadedQuestions, { type PLQuestionEntry } from './prairielearn/loadedQuestions';
import getMarkdownContent from './prairielearn/markdownContent';
import syncPLCourses from './prairielearn/syncCourses';

// TODO: Test concurrent imports

const handleImportPrairielearnQuestions: RouterRequestHandler<
	ImportHandlerPayload,
	{},
	any,
	QuestionImportQuery
> = async (request, response) => {
	const courseId: mongoose.Types.ObjectId = response.locals.course._id;
	const { tag } = request.query;
	// TODO: Ping AI tagger if tag is enabled before importing

	let extractedInfo: Awaited<ReturnType<typeof extractQuestionsArchive>>;
	try {
		extractedInfo = await extractQuestionsArchive(request.body);
	} catch (error) {
		console.error('Failed to process zip:', error);
		throw new InvalidRequestError('Invalid zip file content.');
	}
	const removeQuestionsDir = () => {
		fs.remove(extractedInfo.questionsDir).catch((error) => {
			console.error('Error encountered while removing questions directory:', error);
		});
	};
	try {
		await syncPLCourses({ course: true });
	} catch (error) {
		console.error('Failed to load questions from disk:', error);
		removeQuestionsDir();

		if (error instanceof APIError) {
			throw error;
		}
		throw new InternalServerError(
			'An unexpected error occurred while loading questions.'
		);
	}
	let loadedQuestions;
	try {
		loadedQuestions = await getLoadedQuestions(extractedInfo.qidPrefix);
	} catch (error) {
		console.error('Failed to fetch loaded questions:', error);
		removeQuestionsDir();

		if (error instanceof APIError) {
			throw error;
		}
		throw new InternalServerError(
			'An unexpected error occurred while processing loaded questions.'
		);
	}
	if (loadedQuestions.length === 0) {
		return { count: 0 };
	}
	let newQuestionPayloads;
	try {
		const questionPromises = loadedQuestions.map(({ id, qid, title, tags }) =>
			getMarkdownContent(id)
				.then<PLQuestionEntry>((content) => {
					console.log(
						`Successfully fetched content for PL question #${id} - ${qid}: ${title}`
					);
					return { id, qid, title, tags, content };
				})
				.catch((error) => {
					console.error(
						`Failed to fetch content for PL question #${id} - ${qid}: ${title}`
					);
					throw error;
				})
		);
		newQuestionPayloads = (await Promise.allSettled(questionPromises))
			.filter((result) => result.status === 'fulfilled')
			.map(({ value: question }) => ({
				course: courseId,
				title: question.title,
				content: question.content,
				contentType: QuestionContentType.HTML,
				source: QuestionSourceType.PRAIRIELEARN,
				sourceTags: question.tags,
				metadata: JSON.stringify({ renderId: question.id }),
			}));
	} catch (error) {
		console.error('Failed to fetch loaded questions and create documents:', error);
		removeQuestionsDir();
		throw new InternalServerError(
			'An unexpected error occurred while fetching loaded questions.'
		);
	}
	if (newQuestionPayloads.length === 0) {
		return { count: 0 };
	}
	if (tag === 'true') {
		try {
			// prettier-ignore
			const taggingPromises = newQuestionPayloads.map((question) =>
				generateTreeTags(question.content).then((treeTags) => {
					return {
						...question,
						treeTags: treeTags?.map((tag) => JSON.stringify(tag)) ?? [],
					};
				})
			);
			newQuestionPayloads = (await Promise.allSettled(taggingPromises))
				.filter((result) => result.status === 'fulfilled')
				.map(({ value: question }) => question);
		} catch (error) {
			console.error('Failed to tag imported questions:', error);
			removeQuestionsDir();
			throw new InternalServerError(
				'An unexpected error occurred while fetching loaded questions.'
			);
		}
	}
	let newQuestions;
	try {
		newQuestions = await mongoose.connection.transaction(async (session) => {
			return await Question.create(newQuestionPayloads, { ordered: true, session });
		});
	} catch (error) {
		removeQuestionsDir();
		if (error instanceof mongoose.Error.ValidationError) {
			const treeTagsError = error.errors['treeTags'];
			if (treeTagsError) {
				throw new InternalServerError(
					`An unexpected error occurred while validating tree tags: ${treeTagsError.message}`
				);
			}
			throw new InvalidRequestError(`Invalid imported question data: ${error.message}`);
		}
		console.error('Failed to save imported questions to database:', error);
		throw new InternalServerError(
			'An unexpected error occurred while saving imported questions.'
		);
	}
	return { count: newQuestions.length };
};

export default handleImportPrairielearnQuestions;
