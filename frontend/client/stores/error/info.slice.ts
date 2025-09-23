import { createSlice } from '@reduxjs/toolkit';
import type { ErrorPageInfo } from './types';

const infoSlice = createSlice({
	name: 'info',
	initialState: <ErrorPageInfo>{},
	reducers: {},
});

export default infoSlice.reducer;
