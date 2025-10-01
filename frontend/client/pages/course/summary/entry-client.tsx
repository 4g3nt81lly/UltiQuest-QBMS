import ServerComponent from '@client/components/ServerComponent';
import store from '@client/stores/course/summary/store';
import { hydrateRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import CourseSummaryPage from './CourseSummaryPage';

hydrateRoot(
	document.getElementById('root')!,
	<ServerComponent>
		<Provider store={store}>
			<CourseSummaryPage />
		</Provider>
	</ServerComponent>
);
