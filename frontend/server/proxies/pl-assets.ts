import { createProxyMiddleware } from 'http-proxy-middleware';
import { PRAIRIELEARN_BASE_URL } from '../shared.ts';

// Forward requests for static assets to the PrairieLearn server
const plAssetsProxyMiddleware = createProxyMiddleware({
	target: new URL('/assets', PRAIRIELEARN_BASE_URL).href,
	changeOrigin: true,
	pathFilter: ['/public', '/elements', '/node_modules', '/build'],
});

export default plAssetsProxyMiddleware;
