import ReduxPreloadScript from '@client/components/ReduxPreloadScript';
import DashboardPage from '@client/pages/dashboard/DashboardPage';
import LoginPage from '@client/pages/login/LoginPage';
import QuestionPage from '@client/pages/question/QuestionPage';
import type { DashboardState } from '@client/types/dashboard/store';
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import type { ServerRenderResult } from './types';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import dashboardSliceReducers from '@client/stores/dashboard/slice-reducers';

export type PageRenderFunctions = {
	renderDashboardPage: typeof renderDashboardPage;
	renderLoginPage: typeof renderLoginPage;
	renderQuestionPage: typeof renderQuestionPage;
};

export function renderDashboardPage(state: DashboardState): ServerRenderResult {
	const store = configureStore<DashboardState>({
		reducer: dashboardSliceReducers,
		preloadedState: state,
	});
	return {
		body: renderToString(
			<StrictMode>
				<Provider store={store}>
					<DashboardPage />
				</Provider>
			</StrictMode>
		),
		preloadScript: renderToString(
			<ReduxPreloadScript payload={state} />
		),
	};
}

export function renderLoginPage(): ServerRenderResult {
	return {
		body: renderToString(
			<StrictMode>
				<LoginPage />
			</StrictMode>
		),
	};
}

export function renderQuestionPage(): ServerRenderResult {
	return {
		body: renderToString(
			<StrictMode>
				<QuestionPage />
			</StrictMode>
		)
	}
}
