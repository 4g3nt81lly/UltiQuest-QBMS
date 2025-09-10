import store from '@client/stores/dashboard/store';
import { StrictMode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import DashboardPage from './DashboardPage';

hydrateRoot(
	document.getElementById('root')!,
	<StrictMode>
		<Provider store={store}>
			<DashboardPage />
		</Provider>
	</StrictMode>
);
