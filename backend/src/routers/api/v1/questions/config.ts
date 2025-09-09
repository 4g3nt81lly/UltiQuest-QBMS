import type { IRouter } from '~/types/rest';
import handleGetQuestions from './get';

export default {
	path: '/questions',
	endpoints: [
		{
			path: '/',
			method: 'get',
			handler: handleGetQuestions,
		},
	],
} satisfies IRouter as IRouter;
