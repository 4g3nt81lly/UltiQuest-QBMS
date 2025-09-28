import type { AnyCallback, Nullable, Optional } from '@shared/types/utility';
import type { Request, Response } from 'express';
import type { StatusCodes } from 'http-status-codes';
import type PageRenderer from './api/PageRenderer';
import type { Server } from './server';

export interface PageRenderResult {
	title?: string;
	head?: string;
	body: string;
	preloadScript?: string;
	[key: string]: Optional<string>;
}

export type RequestHandlerAPI = {
	server: Server;

	readonly request: Request;
	readonly response: Response;

	renderer: Nullable<PageRenderer>;
	status?: StatusCodes;
};

export type HandlerShouldEnd = boolean;

export interface PageRenderConfig {
	readonly path?: string;

	readonly handler?: AnyCallback<
		(this: Server, api: RequestHandlerAPI) => HandlerShouldEnd | void
	>;
	readonly handleError?: AnyCallback<(this: Server, error: any) => boolean>;
}
