import {
	createAsyncThunk,
	type Dispatch,
	type ThunkDispatch,
	type UnknownAction,
	type WritableDraft,
} from '@reduxjs/toolkit';
import type { ICourse } from '@shared/types/model/Course';
import apiController from '@shared/utils/APIController';
import { StatusCodes } from 'http-status-codes';

export interface CoursePagesSharedStates {
	course: ICourse;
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

export function setCourseDetails(
	state: WritableDraft<ICourse>,
	payload: Pick<ICourse, 'name' | 'description'>
) {
	state.name = payload.name;
	state.description = payload.description;
}

export function setCourseState(
	state: WritableDraft<ICourse>,
	payload: Pick<ICourse, 'tagTree'>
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
	{
		id: string;
		recursive: boolean;
	},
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
