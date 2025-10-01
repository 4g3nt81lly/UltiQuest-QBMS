import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { EditableCourse, ICourse } from '@shared/types/model/Course';
import { isPresent } from '@shared/utils/helpers';
import type { CoursePageThunkAPI } from './store';

const courseSlice = createSlice({
	name: 'course',
	initialState: <ICourse>{},
	reducers: {},
	extraReducers(builder) {
		builder.addCase(editCourseDetails.fulfilled, (state, { payload }) => {
			if (isPresent(payload.name)) {
				state.name = payload.name;
			}
			if (isPresent(payload.description)) {
				state.description = payload.description;
			}
		});
	},
});

// TODO: Actually edit course details
export const editCourseDetails = createAsyncThunk<
	any,
	Partial<EditableCourse>,
	CoursePageThunkAPI
>('course/edit', async (editInfo, { getState }) => {
	// Invoke edit endpoint to actually modify course details
	const state = getState();
	return {
		name: editInfo.name,
		description: editInfo.description,
	};
});

export const courseSummaryPageActions = courseSlice.actions;

export default courseSlice.reducer;
