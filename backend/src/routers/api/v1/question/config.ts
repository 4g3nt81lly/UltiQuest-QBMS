import { authenticateRequest } from '~/middleware/auth';
import { verifyQuestion } from '~/middleware/question';
import type { IRouter } from '~/types/rest';
import handleCreateQuestion from './create';
import handleDeleteQuestion from './delete';
import handleEditQuestion from './edit';
import handleGetQuestion from './get';
import handleRenderQuestion from './render';

export default {
	path: '/question',
	middleware: [authenticateRequest],
	endpoints: [
		{
			path: '/create',
			method: 'post',
			handler: handleCreateQuestion,
		},
		{
			path: '/:questionId',
			method: 'get',
			middleware: [verifyQuestion],
			handler: handleGetQuestion,
		},
		{
			path: '/:questionId',
			method: 'put',
			middleware: [verifyQuestion],
			handler: handleEditQuestion,
		},
		{
			path: '/:questionId',
			method: 'delete',
			handler: handleDeleteQuestion,
		},
		{
			path: '/:questionId/render',
			method: 'get',
			handler: handleRenderQuestion,
		},
	],
} satisfies IRouter as IRouter;
