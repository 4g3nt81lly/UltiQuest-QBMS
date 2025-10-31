import { createSlice } from '@reduxjs/toolkit';
import type { CourseSearchResultsPageStates } from './store';

const querySlice = createSlice({
	name: 'treeTagNode',
	initialState: <CourseSearchResultsPageStates['query']>{
		keyword: '',
		basic: null,
		advanced: null,
	},
	reducers: {},
});

export const courseSearchResultsPageQueryActions = querySlice.actions;

export default querySlice.reducer;
