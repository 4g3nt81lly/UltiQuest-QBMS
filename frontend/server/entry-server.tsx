import ReduxPreloadScript from '@client/components/ReduxPreloadScript';
import ServerComponent from '@client/components/ServerComponent';
import CoursePage from '@client/pages/course/CoursePage';
import DashboardPage from '@client/pages/dashboard/DashboardPage';
import ErrorPage from '@client/pages/error/ErrorPage';
import LoginPage from '@client/pages/login/LoginPage';
import QuestionPage from '@client/pages/question/QuestionPage';
import coursePageSliceReducers from '@client/stores/course/slice-reducers';
import type { CoursePageStates } from '@client/stores/course/store';
import dashboardPageSliceReducers from '@client/stores/dashboard/slice-reducers';
import type { DashboardPageStates } from '@client/stores/dashboard/store';
import errorPageSliceReducers from '@client/stores/error/slice-reducers';
import type { ErrorPageStates } from '@client/stores/error/store';
import questionPageSliceReducers from '@client/stores/question/slice-reducers';
import type { QuestionPageStates } from '@client/stores/question/store';
import { configureStore } from '@reduxjs/toolkit';
import { renderToString } from 'react-dom/server';
import { Provider } from 'react-redux';
import type { PageRenderResult } from './types.ts';

const pageRenderFunctions = {
	renderLoginPage(): PageRenderResult {
		return {
			body: renderToString(
				<ServerComponent>
					<LoginPage />
				</ServerComponent>
			),
		};
	},

	renderDashboardPage(state: DashboardPageStates): PageRenderResult {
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
	},

	renderCoursePage(state: CoursePageStates): PageRenderResult {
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
	},

	renderQuestionPage(state: QuestionPageStates): PageRenderResult {
		const store = configureStore<QuestionPageStates>({
			reducer: questionPageSliceReducers,
			preloadedState: state,
		});
		return {
			body: renderToString(
				<ServerComponent>
					<Provider store={store}>
						<QuestionPage />
					</Provider>
				</ServerComponent>
			),
			preloadScript: renderToString(<ReduxPreloadScript payload={state} />),
		};
	},

	renderErrorPage(state: ErrorPageStates): PageRenderResult {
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
	},
};

export default pageRenderFunctions;

export type PageRenderFunctions = typeof pageRenderFunctions;
