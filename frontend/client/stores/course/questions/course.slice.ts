import { createSlice } from '@reduxjs/toolkit';
import {
	deleteCourseQuestions,
	deleteQuestions,
	deleteTreeTag,
	editCourseDetails,
	insertTreeTag,
	setCourseDetails,
	setCourseTagTree,
	updateTreeTag,
} from '../course.actions';
import type { CourseQuestionsPageStates } from './store';

const courseSlice = createSlice({
	name: 'course',
	initialState: <CourseQuestionsPageStates['course']>{},
	reducers: {},
	extraReducers(builder) {
		builder
			.addCase(editCourseDetails.fulfilled, setCourseDetails)
			.addCase(insertTreeTag.fulfilled, setCourseTagTree)
			.addCase(deleteTreeTag.fulfilled, setCourseTagTree)
			.addCase(updateTreeTag.fulfilled, setCourseTagTree)
			.addCase(deleteQuestions.fulfilled, (state, { meta }) => {
				deleteCourseQuestions(
					state.questions,
					Object.keys(meta.arg.selectedQuestions)
				);
			})
			.addCase(deleteQuestions.rejected, (state, { error }) => {
				const errorMessage = (error as Error).message;
				console.error('Failed to delete selected questions:', error);
				// TODO: Use modal to display error messages
				alert(`Failed to delete selected questions: ${errorMessage}`);
			});
	},
});

export const courseQuestionsPageCourseActions = courseSlice.actions;

export default courseSlice.reducer;
