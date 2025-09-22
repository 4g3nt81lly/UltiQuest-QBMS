import { getPreloadedState } from '@client/utils/helpers';
import { configureStore } from '@reduxjs/toolkit';
import sliceReducers from './slice-reducers';
import type { ErrorInfo } from './types';

export type ErrorPageStates = {
	info: ErrorInfo;
};

const store = configureStore<ErrorPageStates>({
	reducer: sliceReducers,
	preloadedState: getPreloadedState(),
});

export default store;
