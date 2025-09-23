import renderCoursePage from './pages/course';
import renderDashboardPage from './pages/dashboard';
import renderErrorPage from './pages/error';
import renderLoginPage from './pages/login';
import renderQuestionPage from './pages/question';

import shared from '@shared/server.exports';

export type ServerEntry = {
	render: PageRenderFunctions;
} & typeof shared;

export type PageRenderFunctions = typeof pageRenderFunctions;

const pageRenderFunctions = {
	renderLoginPage,
	renderDashboardPage,
	renderCoursePage,
	renderQuestionPage,
	renderErrorPage,
};

export default {
	render: pageRenderFunctions,
	...shared,
} satisfies ServerEntry;
