import ReduxPreloadScript from '@client/components/ReduxPreloadScript';
import ServerComponent from '@client/components/ServerComponent';
import CoursePage from '@client/pages/course/CoursePage';
import coursePageSliceReducers from '@client/stores/course/slice-reducers';
import type { CoursePageStates } from '@client/stores/course/store';
import { configureStore } from '@reduxjs/toolkit';
import type { PageRenderResult } from '@server/types';
import { renderToString } from 'react-dom/server';
import { Provider } from 'react-redux';

export default function renderCoursePage(state: CoursePageStates): PageRenderResult {
	const store = configureStore<CoursePageStates>({
		reducer: coursePageSliceReducers,
		preloadedState: state,
	});
	return {
		body: renderToString(
			<ServerComponent>
				<Provider store={store}>
					<CoursePage />
				</Provider>
			</ServerComponent>
		),
		preloadScript: renderToString(<ReduxPreloadScript payload={state} />),
	};
}
