import {
	createProxyMiddleware,
	responseInterceptor,
} from 'http-proxy-middleware';
import { PRAIRIELEARN_BASE_URL } from '../shared.ts';

// TODO: Also forward requests for assets in /clientFilesQuestion

// Forward requests for question pages to the PrairieLearn server
const plQuestionPagesProxyMiddleware = createProxyMiddleware({
	target: new URL('/pl/course/1/question', PRAIRIELEARN_BASE_URL).href,
	changeOrigin: true,
	selfHandleResponse: true,
	pathRewrite: (path) => `${path}/preview`,
	on: {
		proxyRes: responseInterceptor(
			async (buffer, proxyResponse, request, response) => {
				// Disable CSP directive frame-ancestors 'none';
				response.setHeader(
					'Content-Security-Policy',
					"frame-ancestors 'self';"
				);
				// Enable same-origin x-frame-options
				response.setHeader('X-Frame-Options', 'SAMEORIGIN');

				// TODO: Remove PL cookies

				return buffer;
			}
		),
	},
});

export default plQuestionPagesProxyMiddleware;
