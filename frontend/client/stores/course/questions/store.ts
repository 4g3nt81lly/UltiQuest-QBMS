import { configureStore } from '@reduxjs/toolkit';
import { getPreloadedState } from '@shared/utils/helpers';
import type {
	CoursePagesSharedStates,
	CoursePagesThunkAPI,
} from '../course.actions';
import sliceReducers from './slice-reducers';

export interface CourseQuestionsPageStates extends CoursePagesSharedStates {}

const store = configureStore<CourseQuestionsPageStates>({
	reducer: sliceReducers,
	preloadedState: getPreloadedState(),
});

export default store;

export type CourseQuestionsPageDispatch = typeof store.dispatch;

export interface CourseQuestionsPageThunkAPI extends CoursePagesThunkAPI {
	state: CourseQuestionsPageStates;
	dispatch: CourseQuestionsPageDispatch;
}
