import { createSlice } from '@reduxjs/toolkit';
import type { Courses } from './types';

const coursesSlice = createSlice({
	name: 'courses',
	initialState: <Courses>[],
	reducers: {},
});

export default coursesSlice.reducer;
