import { configureStore } from '@reduxjs/toolkit';
import type { ICourse } from '@shared/types/model/Course';
import type {
	IQuestion,
	QuestionQueryAnyClause,
	QuestionQueryClauseOption,
} from '@shared/types/model/Question';
import type { Nullable } from '@shared/types/utility';
import { getPreloadedState } from '@shared/utils/helpers';
import type {
	CoursePagesSharedStates,
	CoursePagesThunkAPI,
} from '../course.actions';
import sliceReducers from './slice-reducers';

export interface CourseSearchResultsPageStates extends CoursePagesSharedStates {
	course: Omit<Required<ICourse>, 'users' | 'questions'>;
	query: {
		keyword: string;
		basic: Nullable<QuestionQueryClauseOption[]>;
		advanced: Nullable<QuestionQueryAnyClause>;
	};
	questions: IQuestion[];
}

const store = configureStore<CourseSearchResultsPageStates>({
	reducer: sliceReducers,
	preloadedState: getPreloadedState(),
});

export default store;

export type CourseSearchResultsPageDispatch = typeof store.dispatch;

export interface CourseSearchResultsPageThunkAPI extends CoursePagesThunkAPI {
	state: CourseSearchResultsPageStates;
	dispatch: CourseSearchResultsPageDispatch;
}
