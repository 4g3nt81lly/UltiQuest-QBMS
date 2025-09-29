import type { APIRequestOptions } from '@shared/types/api';
import type { Optional } from '@shared/types/utility';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import axios from 'axios';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import express, { type Request, type Response } from 'express';
import fs from 'fs-extra';
import type http from 'http';
import { StatusCodes } from 'http-status-codes';
import path, { resolve as resolvePath } from 'node:path';
import {
	createServer as createViteServer,
	type PluginOption,
	type ViteDevServer,
} from 'vite';
import PageProcessor from './api/PageProcessor.ts';
import type { PageSourcePath, ServerEntry } from './entry-server.ts';
import { processPLQuestionPage } from './helpers.ts';
import plAssetsProxyMiddleware from './proxies/pl-assets.ts';
import plQuestionPagesProxyMiddleware from './proxies/pl-question.ts';
import restProxyMiddleware from './proxies/rest.ts';
import socketProxyMiddleware from './proxies/socket.ts';
import {
	__dist_client_dirname,
	__dist_server_dirname,
	__src_client_dirname,
	__src_dirname,
	__src_server_dirname,
	API_BASE_URL,
	Constants,
	PRAIRIELEARN_BASE_URL,
	PRODUCTION,
} from './shared.ts';
import type { PageRenderConfig, RequestHandlerAPI } from './types';

const serverEntryName = 'entry-server';

type PageRoutePath = string;
type TemplateHTML = string;

export class Server {
	readonly port: number;
	private readonly app: express.Application;
	private httpServer?: http.Server;
	private viteDevServer?: ViteDevServer;

	entry!: ServerEntry;

	readonly templates: Map<PageSourcePath, TemplateHTML>;
	readonly routedTemplateSources: Map<PageRoutePath, PageSourcePath>;

	private _isInitialized: boolean;

	constructor() {
		let port = Number(process.env.PORT);
		if (!Number.isInteger(port)) {
			port = PRODUCTION ? 3000 : 5173;
		}
		this.port = port;
		this.app = express();

		this.templates = new Map();
		this.routedTemplateSources = new Map();

		this._isInitialized = false;
		this.initialize();
	}

	private async initialize() {
		if (!PRODUCTION) {
			await this.configureVite();
		}

		this.configureMiddleware();

		await this.loadSSRModules();
		await this.preloadTemplateAssets();

		await this.configureRoutes();
		this.configure404Handler();

		this._isInitialized = true;
	}

	private async configureVite() {
		this.viteDevServer = await createViteServer({
			appType: 'custom',
			configFile: false,
			plugins: [react(), tailwindcss(), this.customHMRPlugin],
			root: 'client',
			resolve: {
				alias: {
					'@client': resolvePath(__src_dirname, 'client'),
					'@shared': resolvePath(__src_dirname, 'shared'),
					'@server/helpers': resolvePath(__src_dirname, 'server/helpers'),
				},
			},
			server: {
				middlewareMode: true,
				hmr: {
					port: this.port + 1,
				},
				allowedHosts: true,
			},
			clearScreen: false,
		});
	}

	private get customHMRPlugin(): PluginOption {
		// eslint-disable-next-line @typescript-eslint/no-this-alias
		const thisServer = this;
		return {
			name: 'custom-hmr',
			async hotUpdate(options) {
				if (options.modules.length === 0) return;
				switch (this.environment.name) {
					case 'client':
						await thisServer.preloadTemplateAssets(false);
						this.info('hot updated template assets');
						break;
					case 'ssr':
						await thisServer.loadSSRModules(false);
						this.info('reloaded SSR modules');
						break;
				}
			},
		};
	}

	private configureMiddleware() {
		this.app.use(cookieParser());

		this.configureProxyMiddleware();

		this.configureAssetsMiddleware();

		this.app.use(compression());
	}

	private configureProxyMiddleware() {
		// TODO: Whether proxy is necessary should depend on another env variable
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

	private async configureAssetsMiddleware() {
		if (PRODUCTION) {
			this.app.use(
				'/assets',
				express.static(resolvePath(__dist_client_dirname, 'assets'))
			);
		} else {
			this.app.use(this.viteDevServer!.middlewares);
		}
	}

	private async loadSSRModules(verbose: boolean = true) {
		if (PRODUCTION) {
			this.entry = (
				await import(
					resolvePath(__dist_server_dirname, `${serverEntryName}.js`)
				)
			).default;
		} else {
			this.entry = (
				await this.viteDevServer!.ssrLoadModule(
					resolvePath(__src_server_dirname, `${serverEntryName}.ts`),
					{ fixStacktrace: true }
				)
			).default;
		}
		if (verbose) {
			console.log('🔖 Loaded SSR modules');
		}
	}

	private async preloadTemplateAssets(verbose: boolean = true) {
		const templatePagesDir = resolvePath(
			PRODUCTION ? __dist_client_dirname : __src_client_dirname,
			'pages'
		);
		const templateLoadPromises: Promise<void>[] = [];

		// prettier-ignore
		for (const [sourcePath, config] of Object.entries(this.entry.renderConfigs)) {
			// Using sourcePath configured in entry-server.ts as relative path component
			const promise = fs.readFile(
				resolvePath(templatePagesDir, sourcePath, 'index.html'),
				'utf-8'
			);
			templateLoadPromises.push(
				promise.then((templateHTML) => {
					this.templates.set(sourcePath, templateHTML);
					if (!verbose) return;
					if (config.path) {
						this.routedTemplateSources.set(config.path, sourcePath);
						console.log(
							`💿 Loaded routed assets for '${sourcePath}' at ${config.path}`
						);
					} else {
						console.log(`💿 Loaded assets for '${sourcePath}'`);
					}
				})
			);
		}
		await Promise.all(templateLoadPromises);
	}

	private async configureRoutes() {
		for (const [path, sourceId] of this.routedTemplateSources.entries()) {
			const renderConfig = this.entry.renderConfigs[sourceId];
			this.app.get(path, (req, res) => this.servePage(renderConfig, req, res));
		}

		this.app.use('/pl/question', this.servePLQuestionPage.bind(this));
	}

	private async servePage(
		renderConfig: PageRenderConfig,
		request: Request,
		response: Response
	) {
		const routePath = renderConfig.path!;
		const templateSourceId = this.routedTemplateSources.get(routePath)!;
		let templateHTML = this.templates.get(templateSourceId)!;
		if (!PRODUCTION) {
			templateHTML = await this.viteDevServer!.transformIndexHtml(
				'/',
				templateHTML
			);
		}
		const api = this.makeRequestHandlerAPI(request, response, templateHTML);
		try {
			let shouldEnd = renderConfig.handler!.bind(api)(api);
			if (shouldEnd instanceof Promise) {
				shouldEnd = await shouldEnd;
			}
		} catch (err: any) {
			// TODO: Implement more fine-grained error handling
			let shouldAbort = renderConfig.handleError?.bind(this)(err);
			if (shouldAbort instanceof Promise) {
				shouldAbort = await shouldAbort;
			}
			if (shouldAbort) return;

			const error = err as Error;
			console.error('Failed to render page:', error.stack);

			this.sendErrorPage(
				response,
				'UltiQuest - Error',
				`500 Internal Server Error`,
				error.stack ?? 'An unexpected error has occurred.'
			);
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

			this.send404Page(
				response,
				`No PrairieLearn question with QID ${qid} was found.`
			);
		}
	}

	async sendErrorPage(
		response: Response,
		title: string,
		error: string,
		message: string,
		status: StatusCodes = StatusCodes.INTERNAL_SERVER_ERROR
	) {
		let errorPageTemplate = this.templates.get('error')!;
		if (!PRODUCTION) {
			errorPageTemplate = await this.viteDevServer!.transformIndexHtml(
				'/',
				errorPageTemplate
			);
		}
		const errorPageProcessor = new PageProcessor(errorPageTemplate);
		const { body, preloadScript } = this.entry.render.renderErrorPage({
			info: { title: error, message },
		});
		errorPageProcessor.populatePreset({
			title,
			body,
			preloadScript,
		});
		response.status(status).type('html').end(errorPageProcessor.processedHTML);
	}

	async send404Page(response: Response, message?: string) {
		return this.sendErrorPage(
			response,
			'UltiQuest - 404',
			'404 Not Found',
			message ?? 'The page you are looking for does not exist.',
			StatusCodes.NOT_FOUND
		);
	}

	private makeRequestHandlerAPI(
		request: Request,
		response: Response,
		initialTemplate?: string
	): RequestHandlerAPI {
		return {
			server: this,
			request,
			response,
			renderer: this.entry.render,
			processor: initialTemplate ? new PageProcessor(initialTemplate) : null,
			status: StatusCodes.OK,
			setStatus(status) {
				this.status = status;
				return this;
			},
			sendPage(html) {
				if (typeof html !== 'string') {
					html = this.processor?.processedHTML ?? '';
				}
				response.status(this.status).type('html').end(html);
			},
		};
	}

	private configure404Handler() {
		this.app.use((_request, response) => this.send404Page(response));
	}

	async start() {
		const port = process.env.PORT ?? (PRODUCTION ? 3000 : 5173);
		return new Promise<void>((resolve, reject) => {
			if (!this.isInitialized) {
				return setTimeout(() => {
					this.start().then(resolve).catch(reject);
				});
			}
			this.httpServer = this.app.listen(port, (error) => {
				if (error) {
					console.error('❌ Unable to start frontend server:', error);
					this.httpServer = undefined;
					reject(error);
				} else {
					console.log(`✅ Frontend server ready, listening on port ${port}`);
					resolve();
				}
			});
		});
	}

	async stop() {
		await this.viteDevServer?.close();
		return new Promise<void>((resolve, reject) => {
			this.httpServer?.closeAllConnections();
			this.httpServer?.close((error) => {
				if (error) {
					console.error('❌ Unable to stop frontend server:', error);
					reject(error);
				} else {
					console.log(`👋 Frontend server stopped, bye!`);
					resolve();
				}
			});
		});
	}

	get isInitialized(): boolean {
		return this._isInitialized;
	}

	get backendProxy() {
		const uri = `http://localhost:${this.port}/api/v1`;
		return this.entry.apiController.to(uri);
	}

	backendAPI(request: Request) {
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

export default new Server();
