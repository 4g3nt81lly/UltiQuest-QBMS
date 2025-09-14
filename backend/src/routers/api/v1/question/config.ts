import { authenticateRequest } from '~/middleware/auth';
import type { IRouter } from '~/types/rest';
import handleCreateQuestion from './create';
import handleDeleteQuestion from './delete';
import handleGetQuestion from './get';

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
			path: '/create',
			method: 'post',
			handler: handleCreateQuestion,
		},
		{
			path: '/:questionId',
			method: 'delete',
			handler: handleDeleteQuestion,
		},
	],
} satisfies IRouter as IRouter;
