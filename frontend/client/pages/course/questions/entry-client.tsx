import ServerComponent from '@client/components/ServerComponent';
import store from '@client/stores/course/questions/store';
import { hydrateRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import CourseQuestionsPage from './CourseQuestionsPage';

hydrateRoot(
	document.getElementById('root')!,
	<ServerComponent>
		<Provider store={store}>
			<CourseQuestionsPage />
		</Provider>
	</ServerComponent>
);
