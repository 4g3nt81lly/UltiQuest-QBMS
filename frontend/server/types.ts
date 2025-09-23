import type { AnyCallback, Nullable, Optional } from '@shared/types/utility';
import type { Request, Response } from 'express';
import type { StatusCodes } from 'http-status-codes';
import type PageRenderer from './PageRenderer';
import type Server from './Server';
import type { ServerEntry } from './entry-server';

export interface PageRenderResult {
	title?: string;
	head?: string;
	body: string;
	preloadScript?: string;
	[key: string]: Optional<string>;
}

export type RequestHandlerAPI = {
	server: Server;
	entry: ServerEntry;

	renderer: Nullable<PageRenderer>;
	readonly request: Request;
	readonly response: Response;
	status?: StatusCodes;

	setPage(id: string): Nullable<PageRenderer>;
};

export type HandlerShouldEnd = boolean;

export interface PageRenderConfig {
	readonly id: string;
	readonly path?: string;

	readonly handler?: AnyCallback<
		(this: Server, api: RequestHandlerAPI) => HandlerShouldEnd | void
	>;
	readonly handleError?: AnyCallback<(this: Server, error: any) => boolean>;
}
