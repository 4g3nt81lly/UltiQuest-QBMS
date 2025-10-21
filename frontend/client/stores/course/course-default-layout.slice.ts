import { createSlice } from '@reduxjs/toolkit';

const defaultLayoutSlice = createSlice({
    name: 'defaultLayout',
    initialState: <[number, number]>[20, 80],
    reducers: {},
});

export default defaultLayoutSlice.reducer;
