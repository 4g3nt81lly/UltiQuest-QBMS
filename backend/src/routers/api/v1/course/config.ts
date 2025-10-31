import { authenticateRequest } from '~/middleware/auth';
import { verifyCourse } from '~/middleware/course';
import type { IRouter } from '~/types/rest';
import handleCreateCourse from './create';
import handleDeleteCourse from './delete';
import handleEditCourse from './edit';
import handleGetCourse from './get';
import handleImportQuestions from './import';
import handleDeleteQuestions from './questions/delete';
import handleGetQuestions from './questions/get';
import handleGetTags from './tags/get';

export default {
	path: '/course',
	middleware: [authenticateRequest],
	endpoints: [
		{
			path: '/create',
			method: 'post',
			handler: handleCreateCourse,
		},
		{
			path: '/:courseId',
			method: 'get',
			handler: handleGetCourse,
		},
		{
			path: '/:courseId',
			method: 'put',
			middleware: [verifyCourse],
			handler: handleEditCourse,
		},
		{
			path: '/:courseId/import',
			method: 'post',
			middleware: [verifyCourse],
			handler: handleImportQuestions,
		},
		{
			path: '/:courseId/questions',
			method: 'get',
			middleware: [verifyCourse],
			handler: handleGetQuestions,
		},
		{
			path: '/:courseId/questions',
			method: 'delete',
			middleware: [verifyCourse],
			handler: handleDeleteQuestions,
		},
		{
			path: '/:courseId/tags',
			method: 'get',
			middleware: [verifyCourse],
			handler: handleGetTags,
		},
		{
			path: '/:courseId',
			method: 'delete',
			handler: handleDeleteCourse,
		},
	],
} satisfies IRouter as IRouter;
