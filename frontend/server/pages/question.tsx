import ReduxPreloadScript from '@client/components/ReduxPreloadScript';
import ServerComponent from '@client/components/ServerComponent';
import QuestionPage from '@client/pages/question/QuestionPage';
import questionPageSliceReducers from '@client/stores/question/slice-reducers';
import type { QuestionPageStates } from '@client/stores/question/store';
import { configureStore } from '@reduxjs/toolkit';
import type { PageRenderResult } from '@server/types';
import { renderToString } from 'react-dom/server';
import { Provider } from 'react-redux';

export default function renderQuestionPage(state: QuestionPageStates): PageRenderResult {
	const store = configureStore<QuestionPageStates>({
		reducer: questionPageSliceReducers,
		preloadedState: state,
	});
	return {
		body: renderToString(
			<ServerComponent>
				<Provider store={store}>
					<QuestionPage />
				</Provider>
			</ServerComponent>
		),
		preloadScript: renderToString(<ReduxPreloadScript payload={state} />),
	};
}
