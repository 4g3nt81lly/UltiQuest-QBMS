import ReduxPreloadScript from '@client/components/ReduxPreloadScript';
import ServerComponent from '@client/components/ServerComponent';
import ErrorPage from '@client/pages/error/ErrorPage';
import errorPageSliceReducers from '@client/stores/error/slice-reducers';
import type { ErrorPageStates } from '@client/stores/error/store';
import { configureStore } from '@reduxjs/toolkit';
import type { PageRenderResult } from '@server/types';
import { renderToString } from 'react-dom/server';
import { Provider } from 'react-redux';

export default function renderErrorPage(state: ErrorPageStates): PageRenderResult {
	const store = configureStore<ErrorPageStates>({
		reducer: errorPageSliceReducers,
		preloadedState: state,
	});
	// FIXME: Hydration error with text content consisting of $$typeof
	return {
		body: renderToString(
			<ServerComponent>
				<Provider store={store}>
					<ErrorPage />
				</Provider>
			</ServerComponent>
		),
		preloadScript: renderToString(<ReduxPreloadScript payload={state} />),
	};
}
