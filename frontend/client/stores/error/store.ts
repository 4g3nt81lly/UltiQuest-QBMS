import { configureStore } from '@reduxjs/toolkit';
import { getPreloadedState } from '@shared/utils/helpers';
import sliceReducers from './slice-reducers';
import type { ErrorPageInfo } from './types';

export type ErrorPageStates = {
	info: ErrorPageInfo;
};

const store = configureStore<ErrorPageStates>({
	reducer: sliceReducers,
	preloadedState: getPreloadedState(),
});

export default store;
