import ReduxPreloadScript from '@client/components/ReduxPreloadScript';
import ServerComponent from '@client/components/ServerComponent';
import CourseSearchResultsPage from '@client/pages/course/search/CourseSearchResultsPage';
import courseTreeTagPageSliceReducers from '@client/stores/course/search/slice-reducers';
import type { CourseSearchResultsPageStates } from '@client/stores/course/search/store';
import { configureStore } from '@reduxjs/toolkit';
import type { PageRenderResult } from '@server/types';
import { renderToString } from 'react-dom/server';
import { Provider } from 'react-redux';

export default function renderCourseSearchResultsPage(
	state: CourseSearchResultsPageStates
): PageRenderResult {
	const store = configureStore<CourseSearchResultsPageStates>({
		reducer: courseTreeTagPageSliceReducers,
		preloadedState: state,
	});
	return {
		body: renderToString(
			<ServerComponent>
				<Provider store={store}>
					<CourseSearchResultsPage />
				</Provider>
			</ServerComponent>
		),
		preloadScript: renderToString(<ReduxPreloadScript payload={state} />),
	};
}
