import type { AnyCallback } from '@client/types/utility';
import type { Locals, Request } from 'express';
import type { PageRenderFunctions } from './entry-server';
import type Server from './Server';

export interface ServerRenderResult {
	head?: string;
	body: string;
	[key: string]: string | undefined;
}

export type PagePreprocessAPI = {
	request: Request;
	locals: Locals;
	templateHTML: string;
};

export type PageRenderAPI = PagePreprocessAPI & {
	render: PageRenderFunctions;
};

export type PagePostprocessAPI = PagePreprocessAPI & {
	renderResult: ServerRenderResult;
};

export interface PageRenderConfig {
	readonly path: string;

	preprocess?: AnyCallback<(this: Server, api: PagePreprocessAPI) => void>;
	render: AnyCallback<(this: Server, api: PageRenderAPI) => ServerRenderResult>;
	postprocess?: AnyCallback<(this: Server, api: PagePostprocessAPI) => string>;
	handleError?: AnyCallback<(this: Server, error: any) => boolean>;
}
