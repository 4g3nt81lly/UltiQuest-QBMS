import ReduxPreloadScript from '@client/components/ReduxPreloadScript';
import ServerComponent from '@client/components/ServerComponent';
import CourseQuestionsPage from '@client/pages/course/questions/CourseQuestionsPage';
import courseQuestionsPageSliceReducers from '@client/stores/course/questions/slice-reducers';
import type { CourseQuestionsPageStates } from '@client/stores/course/questions/store';
import { configureStore } from '@reduxjs/toolkit';
import type { PageRenderResult } from '@server/types';
import { renderToString } from 'react-dom/server';
import { Provider } from 'react-redux';

export default function renderCourseQuestionsPage(
	state: CourseQuestionsPageStates
): PageRenderResult {
	const store = configureStore<CourseQuestionsPageStates>({
		reducer: courseQuestionsPageSliceReducers,
		preloadedState: state,
	});
	return {
		body: renderToString(
			<ServerComponent>
				<Provider store={store}>
					<CourseQuestionsPage />
				</Provider>
			</ServerComponent>
		),
		preloadScript: renderToString(<ReduxPreloadScript payload={state} />),
	};
}
