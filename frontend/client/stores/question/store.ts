import { configureStore } from '@reduxjs/toolkit';
import type { ICourse } from '@shared/types/model/Course';
import type { IQuestion } from '@shared/types/model/Question';
import { getPreloadedState } from '@shared/utils/helpers';
import sliceReducers from './slice-reducers';

export type QuestionPageStates = {
	course: Omit<ICourse, 'users' | 'questions'>;
	question: IQuestion;
};

const store = configureStore<QuestionPageStates>({
	reducer: sliceReducers,
	preloadedState: getPreloadedState(),
});

export default store;

export type QuestionPageDispatch = typeof store.dispatch;

export type QuestionPageThunkAPI = {
	state: QuestionPageStates;
	dispatch: QuestionPageDispatch;
};
