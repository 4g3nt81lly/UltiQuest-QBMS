import { authenticateRequest } from '~/middleware/auth';
import type { IRouter } from '~/types/rest';
import handleGetUser from './get';
import handleLogin from './login';
import handleRegister from './register';

export default {
	path: '/user',
	endpoints: [
		{
			path: '/',
			method: 'get',
			middleware: [authenticateRequest],
			handler: handleGetUser,
		},
		{
			path: '/login',
			method: 'post',
			handler: handleLogin,
		},
		{
			path: '/register',
			method: 'post',
			handler: handleRegister,
		},
	],
} as IRouter;
