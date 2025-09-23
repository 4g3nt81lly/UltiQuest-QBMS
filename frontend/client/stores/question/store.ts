import { configureStore } from '@reduxjs/toolkit';
import type { IQuestion } from '@shared/types/model/Question';
import { getPreloadedState } from '@shared/utils/helpers';
import sliceReducers from './slice-reducers';

export type QuestionPageStates = {
	question: IQuestion;
};

const store = configureStore<QuestionPageStates>({
	reducer: sliceReducers,
	preloadedState: getPreloadedState(),
});

export default store;
