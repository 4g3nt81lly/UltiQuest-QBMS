import { getPreloadedState } from '@client/utils/helpers';
import { configureStore } from '@reduxjs/toolkit';
import sliceReducers from './slice-reducers';
import type { Courses } from './types';

export type DashboardPageStates = {
	courses: Courses;
};

const store = configureStore<DashboardPageStates>({
	reducer: sliceReducers,
	preloadedState: getPreloadedState(),
});

export default store;
