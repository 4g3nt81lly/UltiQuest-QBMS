import ServerComponent from '@client/components/ServerComponent';
import store from '@client/stores/question/store';
import { hydrateRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import QuestionPage from './QuestionPage';

hydrateRoot(
	document.getElementById('root')!,
	<ServerComponent>
		<Provider store={store}>
			<QuestionPage />
		</Provider>
	</ServerComponent>
);
