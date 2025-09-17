import { authenticateRequest } from '~/middleware/auth';
import { verifyCourse } from '~/middleware/course';
import type { IRouter } from '~/types/rest';
import handleCreateCourse from './create';
import handleDeleteCourse from './delete';
import handleGetCourse from './get';
import handleImportQuestions from './import';

export default {
	path: '/course',
	middleware: [authenticateRequest],
	endpoints: [
		{
			path: '/:courseId',
			method: 'get',
			handler: handleGetCourse,
		},
		{
			path: '/create',
			method: 'post',
			handler: handleCreateCourse,
		},
		{
			path: '/:courseId/import',
			method: 'post',
			middleware: [verifyCourse],
			handler: handleImportQuestions,
		},
		{
			path: '/:courseId',
			method: 'delete',
			handler: handleDeleteCourse,
		},
	],
} satisfies IRouter as IRouter;
