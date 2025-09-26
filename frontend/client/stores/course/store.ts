import { configureStore } from '@reduxjs/toolkit';
import type { ICourse } from '@shared/types/model/Course';
import { getPreloadedState } from '@shared/utils/helpers';
import sliceReducers from './slice-reducers';

export type CoursePageStates = {
	course: ICourse;
};

const store = configureStore<CoursePageStates>({
	reducer: sliceReducers,
	preloadedState: getPreloadedState(),
});

export default store;

export type CoursePageDispatch = typeof store.dispatch;

export type CoursePageThunkAPI = {
	state: CoursePageStates;
	dispatch: CoursePageDispatch;
};
