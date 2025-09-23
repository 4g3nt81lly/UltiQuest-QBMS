import ReduxPreloadScript from '@client/components/ReduxPreloadScript';
import ServerComponent from '@client/components/ServerComponent';
import DashboardPage from '@client/pages/dashboard/DashboardPage';
import dashboardPageSliceReducers from '@client/stores/dashboard/slice-reducers';
import type { DashboardPageStates } from '@client/stores/dashboard/store';
import { configureStore } from '@reduxjs/toolkit';
import type { PageRenderResult } from '@server/types';
import { renderToString } from 'react-dom/server';
import { Provider } from 'react-redux';

export default function renderDashboardPage(state: DashboardPageStates): PageRenderResult {
	const store = configureStore<DashboardPageStates>({
		reducer: dashboardPageSliceReducers,
		preloadedState: state,
	});
	return {
		body: renderToString(
			<ServerComponent>
				<Provider store={store}>
					<DashboardPage />
				</Provider>
			</ServerComponent>
		),
		preloadScript: renderToString(<ReduxPreloadScript payload={state} />),
	};
}
