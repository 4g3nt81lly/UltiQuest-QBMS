import type { EventsMap } from 'node_modules/socket.io/dist/typed-events';
import type { DefaultEventsMap, Socket, Server as SocketIOServer } from 'socket.io';
import type Server from '~/Server';
import type { IRouterEndpointError, IRouterEndpointResponse } from './rest';

export interface SocketConfig<
	ListenerInfoType extends Record<string, any> = {},
	ListenEvents extends EventsMap = DefaultEventsMap,
	EmitEvents extends EventsMap = ListenEvents,
	ServerSideEvents extends EventsMap = DefaultEventsMap,
> extends ISocketNamespace<ListenerInfoType, ListenEvents, EmitEvents, ServerSideEvents> {
	readonly name: '/';
	readonly namespaces?: ISocketNamespace[];
}

export interface ISocketNamespace<
	ListenerInfoType extends Record<string, any> = {},
	ListenEvents extends EventsMap = DefaultEventsMap,
	EmitEvents extends EventsMap = ListenEvents,
	ServerSideEvents extends EventsMap = DefaultEventsMap,
> {
	readonly name: string | RegExp;
	readonly middleware?: SocketMiddleware<ListenEvents, EmitEvents, ServerSideEvents>[];
	readonly listeners: Record<
		string,
		SocketEventListener<any, ListenerInfoType, ListenEvents, EmitEvents, ServerSideEvents>
	>;
}

export type SocketInfo<InfoType extends Record<string, any> = {}> = {
	namespace: string;
	rooms: string[];
	[key: string]: any;
} & InfoType;

export type ISocketAcknowledgement<T> = IRouterEndpointResponse<T>;

export type ISocketError = IRouterEndpointError;

export type SocketEventListener<
	ResponseType = any,
	InfoType extends Record<string, any> = {},
	ListenEvents extends EventsMap = DefaultEventsMap,
	EmitEvents extends EventsMap = ListenEvents,
	ServerSideEvents extends EventsMap = DefaultEventsMap,
> = (
	this: Server,
	info: SocketInfo<InfoType>,
	io: SocketIOServer<ListenEvents, EmitEvents, ServerSideEvents>,
	sender: Socket<ListenEvents, EmitEvents, ServerSideEvents>,
	...args: any[]
) => ResponseType | ISocketAcknowledgement<ResponseType>;

export type SocketMiddleware<
	ListenEvents extends EventsMap = DefaultEventsMap,
	EmitEvents extends EventsMap = ListenEvents,
	ServerSideEvents extends EventsMap = DefaultEventsMap,
> = (
	this: Server,
	io: SocketIOServer<ListenEvents, EmitEvents, ServerSideEvents>,
	sender: Socket<ListenEvents, EmitEvents, ServerSideEvents>,
	next: Parameters<Parameters<typeof SocketIOServer.prototype.use>[0]>[1]
) => void;
