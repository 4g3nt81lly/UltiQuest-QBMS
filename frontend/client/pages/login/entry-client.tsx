import ServerComponent from '@client/components/ServerComponent';
import { hydrateRoot } from 'react-dom/client';
import LoginPage from './LoginPage';

hydrateRoot(
	document.getElementById('root')!,
	<ServerComponent>
		<LoginPage />
	</ServerComponent>
);
