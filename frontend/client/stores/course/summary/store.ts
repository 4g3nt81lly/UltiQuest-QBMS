import { configureStore } from '@reduxjs/toolkit';
import type { ICourse } from '@shared/types/model/Course';
import { getPreloadedState } from '@shared/utils/helpers';
import sliceReducers from './slice-reducers';

export type CourseSummaryPageStates = {
	course: ICourse;
	defaultLayout: [number, number];
};

const store = configureStore<CourseSummaryPageStates>({
	reducer: sliceReducers,
	preloadedState: getPreloadedState(),
});

export default store;

export type CourseSummaryPageDispatch = typeof store.dispatch;

export type CoursePageThunkAPI = {
	state: CourseSummaryPageStates;
	dispatch: CourseSummaryPageDispatch;
};
