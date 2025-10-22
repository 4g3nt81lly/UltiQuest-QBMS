import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type {
	IQuestion,
	QuestionEditPayload,
} from '@shared/types/model/Question';
import type { Nullable } from '@shared/types/utility';
import apiController from '@shared/utils/APIController';
import { StatusCodes } from 'http-status-codes';
import type { QuestionPageThunkAPI } from './store';

const questionSlice = createSlice({
	name: 'question',
	initialState: <IQuestion>{},
	reducers: {},
	extraReducers(builder) {
		builder.addCase(editQuestion.fulfilled, (state, { payload }) => {
			if (!payload) return;
			state.title = payload.title;
			state.description = payload.description;
			state.contentType = payload.contentType;
			state.content = payload.content;
			state.plainTags = payload.plainTags;
			state.treeTags = payload.treeTags;
		});
	},
});

export const editQuestion = createAsyncThunk<
	Nullable<IQuestion>,
	Partial<QuestionEditPayload>,
	QuestionPageThunkAPI
>('course/edit', async (editPayload, { getState }) => {
	const { question } = getState();
	return apiController.default.put<
		Nullable<IQuestion>,
		Partial<QuestionEditPayload>
	>(`/question/${question.id}`, editPayload, {
		expectedStatusCodes: [StatusCodes.OK],
	});
});

export default questionSlice.reducer;
