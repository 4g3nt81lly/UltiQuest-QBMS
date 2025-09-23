import type { APIRequestOptions } from '@shared/types/api';
import type { Optional } from '@shared/types/utility';
import axios from 'axios';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import { StatusCodes } from 'http-status-codes';
import path, { resolve } from 'node:path';
import type { ServerEntry } from './entry-server.ts';
import {
	processPLQuestionPage,
	render404Page,
	renderErrorPage,
} from './helpers.ts';
import PageRenderer from './PageRenderer.ts';
import plAssetsProxyMiddleware from './proxies/pl-assets.ts';
import plQuestionPagesProxyMiddleware from './proxies/pl-question.ts';
import restProxyMiddleware from './proxies/rest.ts';
import socketProxyMiddleware from './proxies/socket.ts';
import {
	__server_dirname,
	API_BASE_URL,
	Constants,
	PRAIRIELEARN_BASE_URL,
	PRODUCTION,
} from './shared.ts';
import type { PageRenderConfig, RequestHandlerAPI } from './types.ts';

const __dist_dirname = resolve(__server_dirname, '../dist');
const __client_dirname = resolve(__dist_dirname, 'client');
const __pages_dirname = resolve(__client_dirname, 'pages');

type PageId = string;
type PagePath = string;
type TemplateHTML = string;

export default class Server {
	protected readonly port: number;
	protected readonly app: express.Application;

	private entry!: ServerEntry;
	private readonly pageRenderConfigs: Map<string, PageRenderConfig>;
	private readonly templates: Map<PageId, TemplateHTML>;
	private readonly routedTemplates: Map<PagePath, TemplateHTML>;

	private _isInitialized: boolean;

	public constructor() {
		let port = Number(process.env.PORT);
		if (!Number.isInteger(port)) {
			port = PRODUCTION ? 3000 : 5173;
		}
		this.port = port;
		this.app = express();

		this.pageRenderConfigs = new Map();
		this.templates = new Map();
		this.routedTemplates = new Map();

		this.configureMiddlewares();

		this._isInitialized = false;

		// Asynchronous initializations
		(async () => {
			await this.loadEntryServerRenderFunctions();
			await this.preloadAssets();

			this.configureRoutes();
			this.configure404Handler();

			this._isInitialized = true;
		})();
	}

	private configureMiddlewares() {
		this.app.use(cookieParser());

		this.configureProxies();

		this.app.use(compression());
		this.app.use(
			'/assets',
			express.static(resolve(__client_dirname, 'assets'))
		);
	}

	private configureProxies() {
		// Once deployed to production, proxy to backend server is not necessary
		if (!PRODUCTION) {
			this.app.use('/api/v1', restProxyMiddleware);
			this.app.use('/socket.io', socketProxyMiddleware);

			console.log('🪧  Configured API proxy to:', API_BASE_URL);

			// This should be registered before the /assets middleware
			this.app.use('/assets', plAssetsProxyMiddleware);
			this.app.use('/pl/question/preview', plQuestionPagesProxyMiddleware);

			console.log(
				'🪧  Configured PrairieLearn proxy to:',
				PRAIRIELEARN_BASE_URL
			);
		}
	}

	private configureRoutes() {
		for (const [path, renderConfig] of this.pageRenderConfigs.entries()) {
			this.app.get(path, (req, res) => this.servePage(renderConfig, req, res));
		}

		this.app.use('/pl/question', this.servePLQuestionPage.bind(this));
	}

	private async preloadAssets() {
		const renderConfigsDir = resolve(__dist_dirname, 'server/configs');
		for (const file of fs.readdirSync(renderConfigsDir)) {
			const renderConfigFilePattern = /^(?<page>[\w-]+)-ssr\.config\.js$/;
			const match = renderConfigFilePattern.exec(file);
			if (match === null) continue;
			const { page } = match.groups!;

			const renderConfigFile = resolve(renderConfigsDir, file);
			const renderConfig = (await import(renderConfigFile))
				.default as PageRenderConfig;
			const templateHTMLPath = resolve(__pages_dirname, page, 'index.html');
			const templateHTML = fs.readFileSync(templateHTMLPath, 'utf-8');

			this.templates.set(renderConfig.id, templateHTML);
			if (renderConfig.path) {
				this.pageRenderConfigs.set(renderConfig.path, renderConfig);
				this.routedTemplates.set(renderConfig.path, templateHTML);
				console.log(
					`💿 Loaded routed assets for '${renderConfig.id}' at ${renderConfig.path}`
				);
			} else {
				console.log(`💿 Loaded assets for '${renderConfig.id}' from /${page}`);
			}
		}
	}

	private async loadEntryServerRenderFunctions() {
		this.entry = (
			await import(resolve(__dist_dirname, 'server/entry-server.js'))
		).default;
		console.log(`🔖 Loaded SSR modules`);
	}

	private async servePage(
		renderConfig: PageRenderConfig,
		request: Request,
		response: Response
	) {
		const templateHTML = this.routedTemplates.get(renderConfig.path!)!;
		const api = this.makeRequestHandlerAPI(request, response, templateHTML);
		try {
			let shouldEnd = renderConfig.handler!.bind(this)(api);
			if (shouldEnd instanceof Promise) {
				shouldEnd = await shouldEnd;
			}
			if (!shouldEnd) {
				response.status(api.status ?? StatusCodes.OK);
				response.type('html').end(api.renderer!.renderedHTML);
			}
		} catch (err: any) {
			let shouldAbort = renderConfig.handleError?.bind(this)(err);
			if (shouldAbort instanceof Promise) {
				shouldAbort = await shouldAbort;
			}
			if (shouldAbort) return;

			const error = err as Error;
			console.error('Failed to render page:', error.stack);

			renderErrorPage(
				api,
				'UltiQuest - Error',
				`500 Internal Server Error`,
				error.stack ?? 'An unexpected error has occurred.'
			);
			response
				.status(StatusCodes.INTERNAL_SERVER_ERROR)
				.type('html')
				.end(api.renderer!.renderedHTML);
		}
	}

	private async servePLQuestionPage(request: Request, response: Response) {
		const qid = request.url;
		try {
			const plURL = path.join('/pl/course/1/course_admin/questions/qid', qid);
			let { data: html } = await axios.get(
				new URL(plURL, PRAIRIELEARN_BASE_URL).href,
				{ validateStatus: (status) => status === StatusCodes.OK }
			);
			html = processPLQuestionPage(html);
			response.status(StatusCodes.OK).type('html').end(html);
		} catch (error) {
			console.error(`Failed to find PL question with QID ${qid}:`, error);

			const api = this.makeRequestHandlerAPI(request, response);
			render404Page(api, `No PrairieLearn question with QID ${qid} was found.`);
			response.status(api.status!).type('html').end(api.renderer!.renderedHTML);
		}
	}

	private makeRequestHandlerAPI(
		request: Request,
		response: Response,
		initialTemplate?: string
	): RequestHandlerAPI {
		const templates = this.templates;
		return {
			server: this,
			entry: this.entry,
			renderer: initialTemplate ? new PageRenderer(initialTemplate) : null,
			request,
			response,
			setPage(id) {
				const templateHTML = templates.get(id)!;
				this.renderer = new PageRenderer(templateHTML);
				return this.renderer;
			},
		};
	}

	private configure404Handler() {
		this.app.use((request, response) => {
			const api = this.makeRequestHandlerAPI(request, response);
			render404Page(api);
			response.status(api.status!).type('html').end(api.renderer!.renderedHTML);
		});
	}

	public start() {
		const port = process.env.PORT ?? (PRODUCTION ? 3000 : 5173);
		if (!this.isInitialized) {
			return setTimeout(this.start.bind(this));
		}
		this.app.listen(port, (error) => {
			if (error) {
				console.log('❌ Unable to start frontend server:', error);
			} else {
				console.log(`✅ Frontend server ready, listening on port ${port}`);
			}
		});
	}

	public get isInitialized(): boolean {
		return this._isInitialized;
	}

	public get backendProxy() {
		const uri = `http://localhost:${this.port}/api/v1`;
		return this.entry.apiController.to(uri);
	}

	public backendAPI(request: Request) {
		const accessToken: Optional<string> =
			request.cookies[Constants.COOKIE_ACCESS_TOKEN_KEY];
		// Request transformation is added to options (which is set only for requests sent from
		// this particular controller instance) instead of defaults so the underlying axios instance
		// with base URL set to API_BASE_URL doesn't capture the access token (which will be stale)
		const options: APIRequestOptions = {};
		if (accessToken) {
			options.requestConfig = {
				transformRequest(data, headers) {
					headers.Authorization = `Bearer ${accessToken}`;
				},
			};
		}
		return this.entry.apiController.to(API_BASE_URL, options);
	}
}
