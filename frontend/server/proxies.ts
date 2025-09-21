import cookie from 'cookie';
import type { Request, Response } from 'express';
import {
	createProxyMiddleware,
	responseInterceptor,
} from 'http-proxy-middleware';
import { StatusCodes } from 'http-status-codes';
import { API_BASE_URL, Constants } from './shared.ts';

const cookieAccessTokenKey = Constants.COOKIE_ACCESS_TOKEN_KEY;

export const restProxyMiddleware = createProxyMiddleware({
	target: API_BASE_URL ?? 'http://localhost:4000/api/v1',
	changeOrigin: true,
	selfHandleResponse: true,
	on: {
		proxyReq(proxyRequest, request: Request) {
			const accessToken = request.cookies[cookieAccessTokenKey];
			if (!accessToken) return;
			proxyRequest.setHeader('Authorization', `Bearer ${accessToken}`);
			proxyRequest.removeHeader('cookie');
		},
		proxyRes: responseInterceptor(
			async (buffer, proxyResponse, request, response) => {
				if (!request.path.match(/\/(login|register)$/)) {
					return buffer;
				}
				try {
					const { data, ...body } = JSON.parse(buffer.toString('utf-8'));
					if (typeof data?.token !== 'string') {
						return buffer;
					}
					response.setHeader(
						'Set-Cookie',
						cookie.serialize(cookieAccessTokenKey, data.token, {
							httpOnly: true,
							path: '/',
							sameSite: 'lax',
							secure: false,
						})
					);
					delete data.token;
					return JSON.stringify({ ...body, data });
				} catch (error) {
					console.error('REST proxy error:', error);

					response.removeHeader('Set-Cookie');
					response.statusCode = StatusCodes.BAD_GATEWAY;
					return JSON.stringify({
						error: 'APIProxyError',
						message: 'An unexpected error occurred on the proxy server.',
					});
				}
			}
		),
		error: (error, request, res) => {
			console.error(`Proxy error:`, error);

			const response = res as Response;
			response.writeHead(StatusCodes.BAD_GATEWAY, {
				'content-type': 'application/json',
			});
			response.end(
				JSON.stringify({
					error: 'APIProxyError',
					message: 'An unexpected error occurred on the proxy server.',
				})
			);
		},
	},
});

export const socketProxyMiddleware = createProxyMiddleware({
	target: API_BASE_URL ?? 'http://localhost:4000',
	changeOrigin: true,
	ws: true,
});
