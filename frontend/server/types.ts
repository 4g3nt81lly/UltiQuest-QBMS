import type { AnyCallback, Nullable } from '@client/types/utility';
import type { Request, Response } from 'express';
import type { StatusCodes } from 'http-status-codes';
import type React from 'react';
import type pageRenderFunctions from './entry-server';
import type PageRenderer from './PageRenderer';
import type Server from './Server';

export interface PageRenderResult {
	title?: string;
	head?: React.ReactNode;
	body: React.ReactNode;
	preloadScript?: React.ReactNode;
	[key: string]: any;
}

export type RequestHandlerAPI = {
	renderer: PageRenderer;

	readonly request: Request;
	readonly response: Response;
	status?: StatusCodes;

	setPage(id: string): Nullable<PageRenderer>;
} & typeof pageRenderFunctions;

export type HandlerShouldEnd = boolean;

export interface PageRenderConfig {
	readonly id: string;
	readonly path?: string;

	readonly handler?: AnyCallback<
		(this: Server, api: RequestHandlerAPI) => HandlerShouldEnd | void
	>;
	readonly handleError?: AnyCallback<(this: Server, error: any) => boolean>;
}
