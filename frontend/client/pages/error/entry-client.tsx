import ServerComponent from '@client/components/ServerComponent';
import store from '@client/stores/error/store';
import { hydrateRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import ErrorPage from './ErrorPage';

hydrateRoot(
	document.getElementById('root')!,
	<ServerComponent>
		<Provider store={store}>
			<ErrorPage />
		</Provider>
	</ServerComponent>
);
