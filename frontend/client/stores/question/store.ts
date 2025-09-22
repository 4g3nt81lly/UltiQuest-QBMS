import { getPreloadedState } from '@client/utils/helpers';
import { configureStore } from '@reduxjs/toolkit';
import sliceReducers from './slice-reducers';
import type { IQuestion } from './types';

export type QuestionPageStates = {
	question: IQuestion;
};

const store = configureStore<QuestionPageStates>({
	reducer: sliceReducers,
	preloadedState: getPreloadedState(),
});

export default store;
