import { StrictMode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import DashboardPage from './DashboardPage';

hydrateRoot(
	document.getElementById('root')!,
	<StrictMode>
		<DashboardPage />
	</StrictMode>
);
