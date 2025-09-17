import fs from 'fs-extra';
import mongoose from 'mongoose';
import { APIError, InternalServerError } from '~/errors/api';
import { InvalidRequestError } from '~/errors/rest';
import Question, {
	QuestionContentType,
	QuestionSourceType,
} from '~/schemas/question/Question';
import type { RouterRequestHandler } from '~/types/rest';
import extractQuestionsArchive from './prairielearn/extractArchive';
import getLoadedQuestions, { type PLQuestionEntry } from './prairielearn/loadedQuestions';
import getQuestionContent from './prairielearn/questionContent';
import syncPLCourses from './prairielearn/syncCourses';

// TODO: Test concurrent imports

const handleImportPrairielearnQuestions: RouterRequestHandler<Promise<number>> = async (
	request,
	response
) => {
	const courseId: mongoose.Types.ObjectId = response.locals.course._id;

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
		return 0;
	}
	let newQuestionDocuments;
	try {
		const questionPromises = loadedQuestions.map(({ id, qid, title, tags }) =>
			getQuestionContent(id)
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
		newQuestionDocuments = (await Promise.allSettled(questionPromises))
			.filter((result) => result.status === 'fulfilled')
			.map(({ value: question }) => ({
				course: courseId,
				title: question.title,
				content: question.content,
				contentType: QuestionContentType.HTML,
				source: QuestionSourceType.PRAIRIELEARN,
				sourceTags: question.tags,
			}));
	} catch (error) {
		console.error('Failed to fetch loaded questions and create documents:', error);
		removeQuestionsDir();
		throw new InternalServerError(
			'An unexpected error occurred while fetching loaded questions.'
		);
	}
	if (newQuestionDocuments.length === 0) {
		return 0;
	}
	// TODO: Invoke AI endpoint to generate tree tags
	let newQuestions;
	try {
		newQuestions = await mongoose.connection.transaction(async (session) => {
			return await Question.create(newQuestionDocuments, { session, ordered: true });
		});
	} catch (error) {
		console.error('Failed to save new question documents to database:', error);
		throw new InternalServerError(
			'An unexpected error occurred while saving imported questions.'
		);
	}
	return newQuestions.length;
};

export default handleImportPrairielearnQuestions;
