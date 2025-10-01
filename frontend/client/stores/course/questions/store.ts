import { configureStore } from '@reduxjs/toolkit';
import type { ICourse } from '@shared/types/model/Course';
import { getPreloadedState } from '@shared/utils/helpers';
import sliceReducers from './slice-reducers';

export type CourseQuestionsPageStates = {
	course: ICourse;
};

const store = configureStore<CourseQuestionsPageStates>({
	reducer: sliceReducers,
	preloadedState: getPreloadedState(),
});

export default store;

export type CourseQuestionsPageDispatch = typeof store.dispatch;

export type CoursePageThunkAPI = {
	state: CourseQuestionsPageStates;
	dispatch: CourseQuestionsPageDispatch;
};
