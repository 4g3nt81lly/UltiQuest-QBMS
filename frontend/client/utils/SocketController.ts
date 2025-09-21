import {
	SocketEmitResponseError,
	SocketEmitTimeoutError,
} from '@client/errors/socket';
import type { Nullable } from '@client/types/utility';
import { debugLog, isPresent } from '@client/utils/helpers';
import { io, type Socket } from 'socket.io-client';

const SOCKET_BASE_URL = import.meta.env.VITE_SOCKET_BASE_URL;
const SOCKET_BASE_PATH = import.meta.env.VITE_SOCKET_BASE_PATH ?? '/socket.io';

export class SocketController {
	private sockets: Map<string, Socket>;

	public constructor() {
		this.sockets = new Map();
	}

	public async connect(
		namespace: string = '/',
		base?: string,
		options: Parameters<typeof io>[1] = {}
	) {
		let url = namespace;
		if (base || SOCKET_BASE_URL) {
			url = new URL(namespace, base ?? SOCKET_BASE_URL).href;
		}
		let socket = this.sockets.get(url);
		if (socket?.connected) {
			return new SocketControllerProxy(socket);
		}
		if (!socket) {
			socket = io(url, {
				path: SOCKET_BASE_PATH,
				withCredentials: true,
				...options,
			});
			this.sockets.set(url, socket);
		}
		socket.connect();

		return new Promise<SocketControllerProxy>((resolve, reject) => {
			socket.once('connect', () => {
				debugLog(
					`📡 Connected to socket server under ${namespace} as ${socket.id}`
				);
				resolve(new SocketControllerProxy(socket));
			});
			socket.once('connect_error', (error: any) => {
				console.error('Socket connection error:', error?.message);
				reject(error);
			});
		});
	}

	public async disconnect(url: string = '/') {
		const socket = this.sockets.get(url);
		if (!socket?.connected) return;

		return new Promise<void>((resolve) => {
			socket.once('disconnect', () => {
				debugLog('⛓️‍💥 Disconnected socket.');
				this.sockets.delete(url);
				resolve();
			});
			socket.disconnect();
		});
	}

	public to(url: string): Nullable<SocketControllerProxy> {
		const socket = this.sockets.get(url);
		return socket ? new SocketControllerProxy(socket) : null;
	}

	public from(url: string): Nullable<SocketControllerProxy> {
		return this.to(url);
	}

	public get global(): Nullable<SocketControllerProxy> {
		return this.to('/');
	}

	public socket(namespace: string): Nullable<Socket> {
		return this.sockets.get(namespace) ?? null;
	}

	public connected(namespace: string): boolean {
		return !!this.sockets.get(namespace)?.connected;
	}
}

class SocketControllerProxy {
	private readonly _socket: Socket;
	private _timeout: Nullable<number>;

	constructor(socket: Socket) {
		this._socket = socket;
		this._timeout = null;
	}

	public timeout(timeout: number) {
		this._timeout = timeout;
		return this;
	}

	public emit(event: string, ...args: any[]): SocketControllerProxy {
		this._socket.emit(event, ...args);
		return this;
	}

	public async emitWithCallback<ResponseType, ErrorInfo = any>(
		event: string,
		...args: any[]
	): Promise<ResponseType> {
		let socket = this._socket;
		const timeout = this._timeout ?? 0;
		if (timeout > 0) {
			socket = socket.timeout(timeout * 1000);
		}
		let response: any;
		try {
			response = await socket.emitWithAck(event, ...args);
		} catch {
			throw new SocketEmitTimeoutError(timeout);
		}
		if (response && isPresent(response.error)) {
			throw new SocketEmitResponseError<ErrorInfo>(response.error!);
		}
		return response;
	}

	public on(event: string, listener: (...args: any[]) => void) {
		this._socket.on(event, listener);
		return this;
	}

	public once(event: string, listener: (...args: any[]) => void) {
		this._socket.once(event, listener);
		return this;
	}

	public off(event: string) {
		this._socket.off(event);
		return this;
	}

	public get socket() {
		return this._socket;
	}
}

export default new SocketController();
