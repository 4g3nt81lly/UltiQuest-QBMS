import { authenticateRequest } from '~/middleware/auth';
import type { IRouter } from '~/types/rest';
import handleGetCourse from './get';

export default {
	path: '/course',
	middleware: [authenticateRequest],
	endpoints: [
		{
			path: '/:courseId',
			method: 'get',
			handler: handleGetCourse,
		},
	],
} satisfies IRouter as IRouter;
