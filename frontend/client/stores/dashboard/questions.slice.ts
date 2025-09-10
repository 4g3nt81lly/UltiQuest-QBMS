import type { Questions } from '@client/types/dashboard/questions';
import { createSlice } from '@reduxjs/toolkit';

const questionsSlice = createSlice({
    name: 'questions',
    initialState: <Questions>[],
    reducers: {},
});

export default questionsSlice.reducer;
