import { createSlice } from '@reduxjs/toolkit';
import type { ICourse } from '@shared/types/model/Course';

const courseSlice = createSlice({
	name: 'course',
	initialState: <Omit<ICourse, 'users'>>{},
	reducers: {},
});

export const courseQuestionsPageActions = courseSlice.actions;

export default courseSlice.reducer;
