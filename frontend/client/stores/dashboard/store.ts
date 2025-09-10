import type { DashboardState } from '@client/types/dashboard/store';
import { getPreloadedState } from '@client/utils/helpers';
import { configureStore } from '@reduxjs/toolkit';
import sliceReducers from './slice-reducers';

const store = configureStore<DashboardState>({
	reducer: sliceReducers,
	preloadedState: getPreloadedState(),
});

export default store;
