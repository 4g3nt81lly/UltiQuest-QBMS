import { createSlice } from '@reduxjs/toolkit';
import type { ErrorInfo } from './types';

const infoSlice = createSlice({
	name: 'info',
	initialState: <ErrorInfo>{},
	reducers: {},
});

export default infoSlice.reducer;
