import axios, {
	type AxiosInstance,
	type AxiosRequestConfig,
	type AxiosResponse,
	type CreateAxiosDefaults,
} from 'axios';
import {
	APIRequestCanceledError,
	APIRequestError,
	APIResponseError,
} from '../errors/rest';
import type {
	APIEndpointError,
	APIEndpointPayload,
	APIEndpointResponse,
	APIRequestOptions,
	HttpMethods,
} from '../types/api';
import { isPlainObject, isPresent } from './helpers';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export class APIController {
	private instances: Map<string, AxiosInstance>;

	public constructor() {
		this.instances = new Map();
	}

	static makeRequestConfig(
		options: APIRequestOptions
	): AxiosRequestConfig<any> {
		const config: AxiosRequestConfig = {
			validateStatus(status) {
				if (Array.isArray(options.expectedStatusCodes)) {
					return options.expectedStatusCodes.includes(status);
				}
				return status >= 200 && status < 300;
			},
			...(options.requestConfig ?? {}),
		};

		if (isPresent(options.params) && isPlainObject(options.params)) {
			config.params = options.params;
		}
		const serializedParams: Record<string, string> = {};
		for (const [key, value] of Object.entries(options.serializedQuery ?? {})) {
			serializedParams[key] = JSON.stringify(value);
		}
		config.params = { ...config.params, ...serializedParams };
		// FIXME: This is a temporary fix for stringifying array query parameters
		config.paramsSerializer = { ...config.paramsSerializer, indexes: null };

		if (isPresent(options.data)) {
			config.data = options.data;
		}
		if (isPresent(options.timeout)) {
			config.signal = AbortSignal.timeout(options.timeout);
		}
		return config;
	}

	public to(
		baseURL: string,
		options: APIRequestOptions = {},
		defaults: CreateAxiosDefaults = {}
	): APIControllerInstance {
		let instance = this.instances.get(baseURL);
		if (!instance) {
			const axiosDefaults: CreateAxiosDefaults = {
				withCredentials: true,
				...defaults,
				baseURL,
			};
			instance = axios.create(axiosDefaults);
			this.instances.set(baseURL, instance);
		}
		return new APIControllerInstance(instance, options);
	}

	public get default() {
		return this.to(API_BASE_URL ?? '/');
	}
}

class APIControllerInstance {
	readonly api: AxiosInstance;
	options: AxiosRequestConfig;

	constructor(instance: AxiosInstance, options: APIRequestOptions = {}) {
		this.api = instance;
		this.options = APIController.makeRequestConfig(options);
	}

	private async invoke<T>(
		httpMethod: HttpMethods,
		url: string,
		...args: any[]
	): Promise<T> {
		let response: AxiosResponse<APIEndpointResponse<T>>;
		try {
			response = (await this.api[httpMethod].call(
				this.api,
				url,
				...args
			)) as any;
		} catch (error) {
			if (axios.isCancel(error)) {
				throw new APIRequestCanceledError('Request timed out.');
			}
			if (axios.isAxiosError(error)) {
				const errorPayload = error.response?.data ?? {};
				const { error: name, message } = errorPayload;
				if (isPresent(name) && isPresent(message)) {
					throw new APIResponseError(error.status!, message, name);
				}
			}
			throw new APIRequestError((error as Error).message);
		}
		const { data } = response.data as APIEndpointPayload<T>;
		if (isPresent(data)) {
			return data;
		}
		const { error, message } = response.data as APIEndpointError;
		throw new APIResponseError(response.status, message, error);
	}

	private getRequestConfig(options: APIRequestOptions): AxiosRequestConfig {
		return {
			...this.options,
			...APIController.makeRequestConfig(options),
		};
	}

	public async get<T>(
		url: string,
		options: APIRequestOptions = {}
	): Promise<T> {
		try {
			return this.invoke('get', url, this.getRequestConfig(options));
		} catch (error) {
			throw new APIRequestError((error as Error).message);
		}
	}

	public async post<T, D>(
		url: string,
		data?: D,
		options: APIRequestOptions = {}
	): Promise<T> {
		try {
			return this.invoke('post', url, data, this.getRequestConfig(options));
		} catch (error) {
			throw new APIRequestError((error as Error).message);
		}
	}

	public async put<T, D>(
		url: string,
		data?: D,
		options: APIRequestOptions = {}
	): Promise<T> {
		try {
			return this.invoke('put', url, data, this.getRequestConfig(options));
		} catch (error) {
			throw new APIRequestError((error as Error).message);
		}
	}

	public async patch<T, D>(
		url: string,
		data?: D,
		options: APIRequestOptions = {}
	): Promise<T> {
		try {
			return this.invoke('patch', url, data, this.getRequestConfig(options));
		} catch (error) {
			throw new APIRequestError((error as Error).message);
		}
	}

	public async delete<T, D>(
		url: string,
		options: APIRequestOptions = {}
	): Promise<T> {
		try {
			return this.invoke('delete', url, this.getRequestConfig(options));
		} catch (error) {
			throw new APIRequestError((error as Error).message);
		}
	}
}

const apiController = new APIController();

export default apiController;
