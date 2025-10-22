import { createSlice } from '@reduxjs/toolkit';
import type { ICourse } from '@shared/types/model/Course';
import {
	deleteTreeTag,
	editCourseDetails,
	insertTreeTag,
	setCourseDetails,
	setCourseState,
	updateTreeTag,
} from '../course.actions';

const courseSlice = createSlice({
	name: 'course',
	initialState: <ICourse>{},
	reducers: {},
	extraReducers(builder) {
		builder
			.addCase(editCourseDetails.fulfilled, (state, { payload }) => {
				setCourseDetails(state, payload);
			})
			.addCase(insertTreeTag.fulfilled, (state, { payload }) => {
				setCourseState(state, payload);
			})
			.addCase(deleteTreeTag.fulfilled, (state, { payload }) => {
				setCourseState(state, payload);
			})
			.addCase(updateTreeTag.fulfilled, (state, { payload }) => {
				setCourseState(state, payload);
			});
	},
});

export const courseQuestionsPageActions = courseSlice.actions;

export default courseSlice.reducer;
