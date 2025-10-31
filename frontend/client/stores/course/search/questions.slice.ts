import { createSlice } from '@reduxjs/toolkit';
import { deleteCourseQuestions, deleteQuestions } from '../course.actions';
import type { CourseSearchResultsPageStates } from './store';

const questionsSlice = createSlice({
	name: 'questions',
	initialState: <CourseSearchResultsPageStates['questions']>[],
	reducers: {},
	extraReducers(builder) {
		builder
			.addCase(deleteQuestions.fulfilled, (state, { meta }) => {
				deleteCourseQuestions(state, Object.keys(meta.arg.selectedQuestions));
			})
			.addCase(deleteQuestions.rejected, (state, { error }) => {
				const errorMessage = (error as Error).message;
				console.error('Failed to delete selected questions:', error);
				// TODO: Use modal to display error messages
				alert(`Failed to delete selected questions: ${errorMessage}`);
			});
	},
});

export const courseSearchResultsPageQuestionsActions = questionsSlice.actions;

export default questionsSlice.reducer;
