import { createSlice } from '@reduxjs/toolkit';
import type { ICourse } from '@shared/types/model/Course';

const courseSlice = createSlice({
	name: 'course',
	initialState: <Omit<ICourse, 'users' | 'questions'>>{},
	reducers: {},
});

export default courseSlice.reducer;
