import DashboardPage from '@client/pages/dashboard/DashboardPage';
import LoginPage from '@client/pages/login/LoginPage';
import QuestionPage from '@client/pages/question/QuestionPage';
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import type { ServerRenderResult } from './types';

export type PageRenderFunctions = {
	renderDashboardPage: typeof renderDashboardPage;
	renderLoginPage: typeof renderLoginPage;
	renderQuestionPage: typeof renderQuestionPage;
};

export function renderDashboardPage(): ServerRenderResult {
	return {
		body: renderToString(
			<StrictMode>
				<DashboardPage />
			</StrictMode>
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
