import { StatusCodes } from 'http-status-codes';
import type { IRouter } from '../../../types/rest';
import CourseRouter from './course/config';
import QuestionRouter from './question/config';
import UserRouter from './user/config';

export default {
	path: '/api/v1',
	endpoints: [
		{
			path: '/echo',
			method: 'get',
			middleware: [
				(request, response, next) => {
					console.log('🔊 An echo request was received!');
					next();
				},
			],
			handler(request, response) {
				response.status(StatusCodes.OK);
				return 'OK';
			},
		},
	],
	subrouters: [UserRouter, CourseRouter, QuestionRouter],
} satisfies IRouter as IRouter;
