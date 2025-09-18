import ReduxPreloadScript from '@client/components/ReduxPreloadScript';
import DashboardPage from '@client/pages/dashboard/DashboardPage';
import LoginPage from '@client/pages/login/LoginPage';
import QuestionPage from '@client/pages/question/QuestionPage';
import dashboardSliceReducers from '@client/stores/dashboard/slice-reducers';
import type { DashboardState } from '@client/types/dashboard/store';
import { configureStore } from '@reduxjs/toolkit';
import { StrictMode } from 'react';
import { Provider } from 'react-redux';
import type { PageRenderResult } from './types';

const pageRenderFunctions = {

	renderDashboardPage(state: DashboardState): PageRenderResult {
	const store = configureStore<DashboardState>({
		reducer: dashboardSliceReducers,
		preloadedState: state,
	});
	return {
			body: (
			<StrictMode>
				<Provider store={store}>
					<DashboardPage />
				</Provider>
			</StrictMode>
		),
			preloadScript: (
			<ReduxPreloadScript payload={state} />
		),
	};
	},

	renderLoginPage(): PageRenderResult {
	return {
			body: (
			<StrictMode>
				<LoginPage />
			</StrictMode>
		),
	};
	},

	renderQuestionPage(): PageRenderResult {
	return {
			body: (
			<StrictMode>
				<QuestionPage />
			</StrictMode>
		)
	}
	},
};

export default pageRenderFunctions;

export type PageRenderFunctions = typeof pageRenderFunctions;
