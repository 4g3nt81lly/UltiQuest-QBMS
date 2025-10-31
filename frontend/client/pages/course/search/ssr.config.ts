import type { CourseSearchResultsPageStates } from '@client/stores/course/search/store';
import {
	assertAPIResponseError,
	getCoursePagesDefaultLayout,
	redirectToLoginIfUnauthorized,
} from '@server/helpers';
import type { PageRenderConfig } from '@server/types';
import type { ICourse } from '@shared/types/model/Course';
import type { QuestionQueryAnyClause } from '@shared/types/model/Question';
import type { ICourseTagTreeNode } from '@shared/types/model/TreeTag';
import type { Nullable, Optional } from '@shared/types/utility';
import { isPlainObject } from '@shared/utils/helpers';
import { StatusCodes } from 'http-status-codes';

export default {
	path: '/course/:courseId/search',
	async handler({ server, request, response, renderer, processor }) {
		const { courseId } = request.params;
		const { query, keyword = '' } = request.query;
		if (typeof query !== 'string' || typeof keyword !== 'string') {
			// No query or search keyword provided, redirect to questions page
			response.redirect(`/course/${courseId}/questions`);
			return;
		}
		let parsedQuery;
		try {
			parsedQuery = JSON.parse(query);
		} catch {
			throw new server.entry.error.APIRequestError('Invalid search query.');
		}
		// TODO: Validate search query

		// Create query states to send back to the client
		const questionsQuery: CourseSearchResultsPageStates['query'] = {
			keyword,
			basic: null,
			advanced: null,
		};
		if (Array.isArray(parsedQuery)) {
			// Simple query with an array of query objects
			questionsQuery.basic = parsedQuery;
		} else if (isPlainObject(parsedQuery)) {
			// Advanced query with an array of query objects
			questionsQuery.advanced = parsedQuery;
		} else {
			// Query object is neither an array nor object
			throw new server.entry.error.APIRequestError('Invalid search query.');
		}

		// Query object to send to the backend server
		let questionsServerQuery: QuestionQueryAnyClause;
		if (questionsQuery.basic) {
			questionsServerQuery = {
				and: questionsQuery.basic.map((option) => option.clause),
			};
			if (questionsQuery.keyword) {
				// Add a clause to search for title/content with keyword
				questionsServerQuery.and.push({
					or: [
						{ title: { contains: questionsQuery.keyword } },
						{ content: { contains: questionsQuery.keyword } },
						{ description: { contains: questionsQuery.keyword } },
						// Add clauses to allow results matching other fields
					],
				});
			}
		} else {
			questionsServerQuery = questionsQuery.advanced!;
		}

		let course: ICourse;
		try {
			course = await server
				.backendAPI(request)
				.get<ICourse>(`/course/${courseId}`, {
					serializedQuery: {
						query: {
							questions: {
								query: questionsServerQuery,
							},
							tagTree: true,
						},
					},
					expectedStatusCodes: [StatusCodes.OK],
				});
		} catch (error: any) {
			assertAPIResponseError(error, this);
			if (redirectToLoginIfUnauthorized(error, response)) {
				return;
			}
			if (error.status === StatusCodes.NOT_FOUND) {
				return server.send404Page(response, error.message);
			}
			throw error;
		}

		const { questions, ...courseWithoutQuestions } = course;
		const { body, preloadScript } = renderer.renderCourseSearchResultsPage({
			course: { ...courseWithoutQuestions, tagTree: course.tagTree! },
			defaultLayout: getCoursePagesDefaultLayout(request),
			query: questionsQuery,
			questions,
		});
		processor!.populatePreset({ title: 'Search Results', body, preloadScript });
		this.sendPage();
	},
} satisfies PageRenderConfig;
