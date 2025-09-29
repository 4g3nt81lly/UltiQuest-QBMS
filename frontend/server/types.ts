import type { AnyCallback, Nullable, Optional } from '@shared/types/utility';
import type { Request, Response } from 'express';
import type { StatusCodes } from 'http-status-codes';
import type PageProcessor from './api/PageProcessor';
import type { ServerEntry } from './entry-server';
import type { Server } from './server';

export interface PageRenderResult {
	title?: string;
	head?: string;
	body: string;
	preloadScript?: string;
	[key: string]: Optional<string>;
}

export type RequestHandlerAPI = {
	readonly server: Server;

	readonly request: Request;
	readonly response: Response;

	readonly renderer: ServerEntry['render'];
	readonly processor: Nullable<PageProcessor>;

	status: StatusCodes;

	setStatus(status: StatusCodes): RequestHandlerAPI;
	sendPage(html?: string): void;
};

export type HandlerShouldEnd = boolean;

export interface PageRenderConfig {
	readonly path?: string;

	readonly handler?: AnyCallback<
		(this: RequestHandlerAPI, api: RequestHandlerAPI) => void
	>;
	readonly handleError?: AnyCallback<(this: Server, error: any) => boolean>;
}
