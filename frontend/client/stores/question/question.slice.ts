import { createSlice } from '@reduxjs/toolkit';
import type { IQuestion } from '@shared/types/model/Question';

const questionSlice = createSlice({
	name: 'question',
	initialState: <IQuestion>{},
	reducers: {},
});

export default questionSlice.reducer;
