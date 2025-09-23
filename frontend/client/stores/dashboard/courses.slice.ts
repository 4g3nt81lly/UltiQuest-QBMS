import { createSlice } from '@reduxjs/toolkit';
import type { DashboardPageCourses } from './types';

const coursesSlice = createSlice({
	name: 'courses',
	initialState: <DashboardPageCourses>[],
	reducers: {},
});

export default coursesSlice.reducer;
