import type { CourseQuestionSelection } from '@client/pages/course/questions/QuestionTable';
import {
	createAsyncThunk,
	type Dispatch,
	type PayloadAction,
	type ThunkDispatch,
	type UnknownAction,
	type WritableDraft,
} from '@reduxjs/toolkit';
import type { ICourse } from '@shared/types/model/Course';
import type { IQuestion, IQuestionId } from '@shared/types/model/Question';
import type { Optional } from '@shared/types/utility';
import apiController from '@shared/utils/APIController';
import { StatusCodes } from 'http-status-codes';

export interface CoursePagesSharedStates {
	course: Pick<ICourse, 'id'>;
	defaultLayout: [number, number];
}

export interface CoursePagesThunkAPI {
	state: CoursePagesSharedStates;
}

export type CoursePagesDispatch = ThunkDispatch<
	CoursePagesSharedStates,
	undefined,
	UnknownAction
> &
	Dispatch;

export const navigateToCoursePage = createAsyncThunk<
	void,
	{ path: string },
	CoursePagesThunkAPI
>('course/navigate', ({ path }, { getState }) => {
	const { course } = getState();
	window.location.href = `/course/${course.id}/${path}`;
});

export function setCourseDetails(
	state: WritableDraft<Pick<ICourse, 'name' | 'description'>>,
	{ payload }: PayloadAction<Pick<ICourse, 'name' | 'description'>>
) {
	state.name = payload.name;
	state.description = payload.description;
}

export function setCourseTagTree(
	state: WritableDraft<Pick<ICourse, 'tagTree'>>,
	{ payload }: PayloadAction<Pick<ICourse, 'tagTree'>>
) {
	state.tagTree = payload.tagTree;
}

export const editCourseDetails = createAsyncThunk<
	ICourse,
	Partial<Pick<ICourse, 'name' | 'description'>>,
	CoursePagesThunkAPI
>('course/edit-details', async ({ name, description }, { getState }) => {
	const { course } = getState();
	return apiController.default.put<ICourse, any>(
		`/course/${course.id}`,
		{ name, description },
		{ expectedStatusCodes: [StatusCodes.OK] }
	);
});

export const insertTreeTag = createAsyncThunk<
	ICourse,
	{ name: string; description: string; parent?: string },
	CoursePagesThunkAPI
>('course/insert-tag', async ({ name, description, parent }, { getState }) => {
	const { course } = getState();
	return apiController.default.put<ICourse, any>(
		`/course/${course.id}`,
		{
			tagTree: {
				action: 'insert',
				parent,
				subtree: { name, description },
			},
		},
		{ expectedStatusCodes: [StatusCodes.OK] }
	);
});

export const deleteTreeTag = createAsyncThunk<
	ICourse,
	{ id: string; recursive: boolean },
	CoursePagesThunkAPI
>('course/delete-tag', async ({ id, recursive }, { getState }) => {
	const { course } = getState();
	return apiController.default.put<ICourse, any>(
		`/course/${course.id}`,
		{
			tagTree: {
				action: 'delete',
				tag: { id },
				recursive,
			},
		},
		{ expectedStatusCodes: [StatusCodes.OK] }
	);
});

export const updateTreeTag = createAsyncThunk<
	ICourse,
	Pick<ICourse, 'id' | 'name' | 'description'>,
	CoursePagesThunkAPI
>('course/update-tag', async ({ id, name, description }, { getState }) => {
	const { course } = getState();
	return apiController.default.put<ICourse, any>(
		`/course/${course.id}`,
		{
			tagTree: {
				action: 'update',
				tag: { id, name, description },
			},
		},
		{ expectedStatusCodes: [StatusCodes.OK] }
	);
});

export function deleteCourseQuestions(
	questions: WritableDraft<IQuestion>[],
	deletedQuestions: IQuestionId[]
) {
	for (const deletedQuestionId of deletedQuestions) {
		const index = questions.findIndex(
			(question) => question.id === deletedQuestionId
		);
		if (index > -1) {
			questions.splice(index, 1);
		}
	}
}

export const deleteQuestions = createAsyncThunk<
	void,
	Pick<CourseQuestionSelection, 'selectedQuestions'>,
	CoursePagesThunkAPI
>('course/delete-questions', async ({ selectedQuestions }, { getState }) => {
	const { course } = getState();
	// Use Axios' params but backend needs to be modified to properly parse query
	return apiController.default
		.delete(`/course/${course.id}/questions`, {
			params: {
				id: Object.keys(selectedQuestions),
			},
			expectedStatusCodes: [StatusCodes.OK],
		})
		.then<void>();
});

export const getTags = createAsyncThunk<
	Pick<IQuestion, 'plainTags' | 'treeTags'>,
	Optional<Partial<{ contains: string | string[] }>>,
	CoursePagesThunkAPI
>('course/get-tags', async (params, { getState }) => {
	const { course } = getState();
	return apiController.default.get<Pick<IQuestion, 'plainTags' | 'treeTags'>>(
		`/course/${course.id}/tags`,
		{ params, expectedStatusCodes: [StatusCodes.OK] }
	);
});
