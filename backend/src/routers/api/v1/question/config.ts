import { authenticateRequest } from '~/middleware/auth';
import type { IRouter } from '~/types/rest';
import handleCreateQuestion from './create';
import handleDeleteQuestion from './delete';
import handleGetQuestion from './get';
import handleRenderQuestion from './render';
import handleTagQuestion from './tag';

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
		{
			path: '/:questionId/tag',
			method: 'put',
			handler: handleTagQuestion,
		},
		{
			path: '/:questionId/render',
			method: 'get',
			handler: handleRenderQuestion,
		},
	],
} satisfies IRouter as IRouter;
