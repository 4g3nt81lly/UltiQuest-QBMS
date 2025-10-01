import { createSlice } from '@reduxjs/toolkit';
import type { ICourse } from '@shared/types/model/Course';

const courseSlice = createSlice({
	name: 'course',
	initialState: <ICourse>{},
	reducers: {},
});

export const courseQuestionsPageActions = courseSlice.actions;

export default courseSlice.reducer;
