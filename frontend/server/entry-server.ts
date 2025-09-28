import renderCoursePage from './pages/course';
import renderDashboardPage from './pages/dashboard';
import renderErrorPage from './pages/error';
import renderLoginPage from './pages/login';
import renderQuestionPage from './pages/question';

import coursePageRenderConfig from '@client/pages/course/ssr.config';
import dashboardPageRenderConfig from '@client/pages/dashboard/ssr.config';
import errorPageRenderConfig from '@client/pages/error/ssr.config';
import loginPageRenderConfig from '@client/pages/login/ssr.config';
import questionPageRenderConfig from '@client/pages/question/ssr.config';

import {
	APIRequestCanceledError,
	APIRequestError,
	APIResponseError,
} from '@shared/errors/rest';
import apiController from '@shared/utils/APIController';
import type { PageRenderConfig } from './types';

export type PageSourcePath = string;

const pageRenderFunctions = {
	renderLoginPage,
	renderDashboardPage,
	renderCoursePage,
	renderQuestionPage,
	renderErrorPage,
};

const pageRenderConfigs: Record<PageSourcePath, PageRenderConfig> = {
	login: loginPageRenderConfig,
	dashboard: dashboardPageRenderConfig,
	course: coursePageRenderConfig,
	question: questionPageRenderConfig,
	error: errorPageRenderConfig,
};

const serverEntry = {
	render: pageRenderFunctions,
	renderConfigs: pageRenderConfigs,
	apiController,
	error: {
		APIResponseError,
		APIRequestError,
		APIRequestCanceledError,
	},
};

export type ServerEntry = typeof serverEntry;

export default serverEntry;
