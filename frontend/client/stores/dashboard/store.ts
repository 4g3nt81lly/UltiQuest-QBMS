import { configureStore } from '@reduxjs/toolkit';
import { getPreloadedState } from '@shared/utils/helpers';
import sliceReducers from './slice-reducers';
import type { DashboardPageCourses } from './types';

export type DashboardPageStates = {
	courses: DashboardPageCourses;
};

const store = configureStore<DashboardPageStates>({
	reducer: sliceReducers,
	preloadedState: getPreloadedState(),
});

export default store;
