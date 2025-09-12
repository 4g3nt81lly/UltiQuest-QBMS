import cors from 'cors';
import express, { type Request, type Response } from 'express';
import type http from 'http';
import { StatusCodes } from 'http-status-codes';
import { Server as SocketIOServer, type Socket } from 'socket.io';
import { InternalServerError, NotFoundError, ServerError } from './errors/server';
import routerConfig from './routers/rest.config';
import socketConfig from './routers/socket.config';
import { FRONTEND_ORIGIN, PORT } from './shared/Environment';
import type { IRouter } from './types/rest';
import type {
	ISocketError,
	ISocketNamespace,
	SocketEventListener,
	SocketInfo,
} from './types/socket';
import {
	sendErrorResponse,
	wrapEndpointRequestHandler,
	wrapMiddleware,
} from './utils/helpers';

export default class Server {
	private readonly app: express.Application;
	private httpServer?: http.Server;
	private socketServer?: SocketIOServer;

	public constructor(app: express.Application) {
		this.app = app;

		this.registerMiddleware();
		this.registerRoutes();
		this.registerErrorHandlers();
	}

	public async start() {
		console.log('🚪 Frontend origin:', FRONTEND_ORIGIN);

		await new Promise<void>((resolve, reject) => {
			this.httpServer = this.app.listen(PORT, (error?: Error) => {
				if (!error) {
					return resolve();
				}
				reject(new Error(`❌ Server could not be started: ${error.message}`));
			});
		});
		this.initializeSocketServer();

		console.log(`🚀 Server started, listening on port ${PORT}...`);
	}

	public stop() {
		this.socketServer?.disconnectSockets();
		this.httpServer?.closeAllConnections();
	}

	private registerMiddleware() {
		this.app.use(express.json());
		this.app.use(express.raw({ type: 'application/*', limit: '10mb' }));

		this.app.use(
			cors({
				origin: [FRONTEND_ORIGIN],
				credentials: true,
			})
		);

		if (routerConfig.middlware && routerConfig.middlware.length > 0) {
			this.app.use(routerConfig.middlware);
		}
	}

	/* REST API */

	private registerRoutes() {
		Server.registerRouter(this.app, routerConfig.routers);
	}

	private static registerRouter(parentRouter: express.Router, iRouters: IRouter[]) {
		if (iRouters.length === 0) {
			return;
		}
		for (const iRouter of iRouters) {
			const router = express.Router();
			// Register middleware before registering endpoint handlers
			if (iRouter.middleware && iRouter.middleware.length > 0) {
				router.use(iRouter.middleware.map(wrapMiddleware));
			}

			for (const endpoint of iRouter.endpoints ?? []) {
				router[endpoint.method](
					endpoint.path,
					...(endpoint.middleware ?? []).map(wrapMiddleware),
					wrapEndpointRequestHandler(endpoint.handler)
				);
			}
			parentRouter.use(iRouter.path, router);

			// configure and register child routers
			this.registerRouter(router, iRouter.subrouters ?? []);
		}
	}

	private registerErrorHandlers() {
		// TODO: register custom error handlers
		this.app.use((request: Request, response: Response) => {
			let error: ServerError = new InternalServerError();
			if (response.statusCode !== StatusCodes.INTERNAL_SERVER_ERROR) {
				response.status(StatusCodes.NOT_FOUND);
				error = new NotFoundError();
			}
			sendErrorResponse(error, response);
		});
	}

	/* Socket.io Server */

	private initializeSocketServer() {
		this.socketServer = new SocketIOServer(this.httpServer!, {
			cors: {
				origin: FRONTEND_ORIGIN,
				credentials: true,
			},
			// maxHttpBufferSize: 100 * 1024 * 1024,
		});
		this.registerSocketNamespace(socketConfig);
		for (const namespace of socketConfig.namespaces ?? []) {
			this.registerSocketNamespace(namespace);
		}

		console.log('🔌 Socket server ready!');
	}

	private registerSocketNamespace(namespace: ISocketNamespace) {
		const socketNamespace = this.socketServer!.of(namespace.name);
		for (const middleware of namespace.middleware ?? []) {
			socketNamespace.use((socket, next) => {
				middleware.call(this, this.socketServer!, socket, next);
			});
		}
		socketNamespace.on('connection', (socket) => {
			console.log(`Socket ${socket.id} connected to ${socket.nsp.name}.`);

			for (const [event, handler] of Object.entries(namespace.listeners)) {
				this.registerSocketEvent(socket, event, handler);
			}
		});
	}

	private registerSocketEvent(
		socket: Socket,
		event: string,
		listener: SocketEventListener
	) {
		const namespace = socket.nsp;
		socket.on(event, (...args) => {
			let acknowledge = null;
			if (args.length > 0 && typeof args.at(-1) === 'function') {
				acknowledge = args.pop();
			}
			const info: SocketInfo = {
				namespace: namespace.name,
				rooms: [...(namespace.adapter.rooms.get(socket.id) ?? [])],
			};
			try {
				const result = listener.call(this, info, this.socketServer!, socket, ...args);
				if (result instanceof Promise && acknowledge) {
					// the event listener returned a promise AND the event expects an acknowledgement
					result
						.then((value) => {
							if (value !== undefined) {
								acknowledge(value);
							}
						})
						.catch((error) => acknowledge(Server.getSocketErrorPayload(error, event)));
				} else if (acknowledge && result !== undefined) {
					acknowledge(result);
				}
			} catch (error: any) {
				if (!acknowledge) return;
				return acknowledge(Server.getSocketErrorPayload(error, event));
			}
		});
	}

	private static getSocketErrorPayload(error: any, event: string): ISocketError {
		const errorPayload: ISocketError = {
			error: 'Error',
			message: `An error occurred when handling the socket event "${event}".`,
		};
		if (error instanceof Error) {
			errorPayload.error = error.constructor.name;
			errorPayload.message = error.message;
		}
		return errorPayload;
	}
}
