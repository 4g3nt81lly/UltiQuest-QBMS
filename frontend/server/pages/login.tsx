import ServerComponent from '@client/components/ServerComponent';
import LoginPage from '@client/pages/login/LoginPage';
import type { PageRenderResult } from '@server/types';
import { renderToString } from 'react-dom/server';

export default function renderLoginPage(): PageRenderResult {
	return {
		body: renderToString(
			<ServerComponent>
				<LoginPage />
			</ServerComponent>
		),
	};
}
