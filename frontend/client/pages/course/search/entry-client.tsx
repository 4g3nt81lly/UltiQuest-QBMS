import ServerComponent from '@client/components/ServerComponent';
import store from '@client/stores/course/search/store';
import { hydrateRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import CourseSearchResultsPage from './CourseSearchResultsPage';

hydrateRoot(
	document.getElementById('root')!,
	<ServerComponent>
		<Provider store={store}>
			<CourseSearchResultsPage />
		</Provider>
	</ServerComponent>
);
