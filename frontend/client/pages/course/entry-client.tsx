import ServerComponent from '@client/components/ServerComponent';
import store from '@client/stores/course/store';
import { hydrateRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import CoursePage from './CoursePage';

hydrateRoot(
	document.getElementById('root')!,
	<ServerComponent>
		<Provider store={store}>
			<CoursePage />
		</Provider>
	</ServerComponent>
);
