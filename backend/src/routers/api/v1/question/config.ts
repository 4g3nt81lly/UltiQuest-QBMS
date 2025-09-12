import { authenticateRequest } from '~/middleware/auth';
import type { IRouter } from '~/types/rest';
import handleGetQuestion from './get';
import handleCreateQuestion from './post';

export default {
	path: '/question',
	middleware: [authenticateRequest],
	endpoints: [
		{
			path: '/:questionId',
			method: 'get',
			handler: handleGetQuestion,
		},
		{
			path: '/:questionId',
			method: 'post',
			handler: handleCreateQuestion,
		},
	],
} satisfies IRouter as IRouter;
