import { createSlice } from '@reduxjs/toolkit';
import {
	deleteTreeTag,
	editCourseDetails,
	insertTreeTag,
	setCourseDetails,
	setCourseTagTree,
	updateTreeTag,
} from '../course.actions';
import type { CourseSearchResultsPageStates } from './store';

const courseSlice = createSlice({
	name: 'course',
	initialState: <CourseSearchResultsPageStates['course']>{},
	reducers: {},
	extraReducers(builder) {
		builder
			.addCase(editCourseDetails.fulfilled, setCourseDetails)
			.addCase(insertTreeTag.fulfilled, setCourseTagTree)
			.addCase(deleteTreeTag.fulfilled, setCourseTagTree)
			.addCase(updateTreeTag.fulfilled, setCourseTagTree);
	},
});

export const courseSearchResultsPageCourseActions = courseSlice.actions;

export default courseSlice.reducer;
