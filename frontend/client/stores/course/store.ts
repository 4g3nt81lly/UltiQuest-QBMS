import { getPreloadedState } from '@client/utils/helpers';
import { configureStore } from '@reduxjs/toolkit';
import type { ICourse } from '../dashboard/types';
import sliceReducers from './slice-reducers';

export type CoursePageStates = {
	course: ICourse;
};

const store = configureStore<CoursePageStates>({
	reducer: sliceReducers,
	preloadedState: getPreloadedState(),
});

export default store;
