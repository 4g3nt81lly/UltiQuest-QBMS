import { createProxyMiddleware } from 'http-proxy-middleware';
import { SOCKET_BASE_URL } from '../shared.ts';

// Forward WebSocket communication from the client to the backend server
const socketProxyMiddleware = createProxyMiddleware({
	target: SOCKET_BASE_URL,
	changeOrigin: true,
	ws: true,
});

export default socketProxyMiddleware;
