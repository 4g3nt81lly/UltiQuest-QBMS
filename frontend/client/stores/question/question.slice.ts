import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { EditableQuestion, IQuestion } from '@shared/types/model/Question';
import type { QuestionPageThunkAPI } from './store';

const questionSlice = createSlice({
	name: 'question',
	initialState: <IQuestion>{},
	reducers: {},
});

// TODO: Actually edit question
export const editQuestion = createAsyncThunk<
	any,
	Partial<EditableQuestion>,
	QuestionPageThunkAPI
>('course/edit', async (editInfo, { getState }) => {
	// Invoke edit endpoint to actually modify question details
	const state = getState();
	return {
		title: editInfo.title,
		description: editInfo.description,
	};
});

export default questionSlice.reducer;
