import { configureStore } from '@reduxjs/toolkit';
import { getPreloadedState } from '@shared/utils/helpers';
import type {
	CoursePagesSharedStates,
	CoursePagesThunkAPI,
} from '../course.actions';
import sliceReducers from './slice-reducers';

export interface CourseSummaryPageStates extends CoursePagesSharedStates {}

const store = configureStore<CourseSummaryPageStates>({
	reducer: sliceReducers,
	preloadedState: getPreloadedState(),
});

export default store;

export type CourseSummaryPageDispatch = typeof store.dispatch;

export interface CourseSummaryPageThunkAPI extends CoursePagesThunkAPI {
	state: CourseSummaryPageStates;
	dispatch: CourseSummaryPageDispatch;
}
