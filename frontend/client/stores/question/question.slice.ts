import { createSlice } from '@reduxjs/toolkit';
import type { IQuestion } from './types';

const questionSlice = createSlice({
	name: 'question',
	initialState: <IQuestion>{},
	reducers: {},
});

export default questionSlice.reducer;
