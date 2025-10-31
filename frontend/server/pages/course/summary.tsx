import ReduxPreloadScript from '@client/components/ReduxPreloadScript';
import ServerComponent from '@client/components/ServerComponent';
import CourseSummaryPage from '@client/pages/course/summary/CourseSummaryPage';
import courseSummaryPageSliceReducers from '@client/stores/course/summary/slice-reducers';
import type { CourseSummaryPageStates } from '@client/stores/course/summary/store';
import { configureStore } from '@reduxjs/toolkit';
import type { PageRenderResult } from '@server/types';
import { renderToString } from 'react-dom/server';
import { Provider } from 'react-redux';

export default function renderCourseSummaryPage(state: CourseSummaryPageStates): PageRenderResult {
	const store = configureStore<CourseSummaryPageStates>({
		reducer: courseSummaryPageSliceReducers,
		preloadedState: state,
	});
	return {
		body: renderToString(
			<ServerComponent>
				<Provider store={store}>
					<CourseSummaryPage />
				</Provider>
			</ServerComponent>
		),
		preloadScript: renderToString(<ReduxPreloadScript payload={state} />),
	};
}
