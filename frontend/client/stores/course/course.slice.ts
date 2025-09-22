import { createSlice } from '@reduxjs/toolkit';
import type { ICourse } from '../dashboard/types';

const courseSlice = createSlice({
	name: 'course',
	initialState: <ICourse>{},
	reducers: {},
});

export default courseSlice.reducer;
