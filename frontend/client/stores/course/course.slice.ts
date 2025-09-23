import { createSlice } from '@reduxjs/toolkit';
import type { ICourse } from '@shared/types/model/Course';

const courseSlice = createSlice({
	name: 'course',
	initialState: <ICourse>{},
	reducers: {},
});

export default courseSlice.reducer;
