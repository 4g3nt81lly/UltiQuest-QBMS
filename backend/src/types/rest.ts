import type { Request, Response } from 'express';
import type { Query } from 'express-serve-static-core';
import type { Nullable } from './utility';

const supportedHttpMethods = ['get', 'post', 'put', 'patch', 'delete'] as const;
export type HttpMethods = (typeof supportedHttpMethods)[number];

export interface RouterConfig {
	readonly routers: IRouter[];
	readonly middlware?: RouterMiddleware[];
	// TODO: add support for custom error handlers
}

export interface IRouter {
	readonly path: string;
	readonly middleware?: RouterMiddleware[];
	readonly endpoints?: IRouterEndpoint<any, any, any>[];
	readonly subrouters?: IRouter[];
}

export interface IRouterEndpoint<
	ResponseType,
	Params = Record<string, string>,
	RequestQuery = Query,
	RequestBody = any,
> {
	readonly path: string;
	readonly method: HttpMethods;
	readonly middleware?: RouterMiddleware<
		void,
		Params,
		RequestBody,
		RequestQuery,
		any,
		any
	>[];
	readonly handler: RouterRequestHandler<
		ResponseType,
		Params,
		RequestBody,
		RequestQuery,
		any,
		any
	>;
}

export interface IRouterEndpointResponse<T> {
	message: string;
	data: Nullable<T>;
}

export interface IRouterEndpointError {
	error: string;
	message?: string;
}

export type RouterMiddleware<
	ReturnType = void,
	Params = Record<string, string>,
	RequestBody = any,
	RequestQuery = Query,
	ResponseBody = any,
	Info extends Record<string, any> = Record<string, any>,
> = RouterRequestHandler<
	ReturnType,
	Params,
	RequestBody,
	RequestQuery,
	ResponseBody,
	Info
>;

export type RouterRequestHandler<
	ReturnType = any,
	Params = Record<string, string>,
	RequestBody = any,
	RequestQuery = Query,
	ResponseBody = any,
	Info extends Record<string, any> = Record<string, any>,
> = (
	request: Request<Params, ResponseBody, RequestBody, RequestQuery, Info>,
	response: Response<ResponseBody, Info>
) => ReturnType | Promise<ReturnType>;
