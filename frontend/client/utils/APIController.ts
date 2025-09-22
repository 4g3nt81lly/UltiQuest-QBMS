import {
	APIRequestCanceledError,
	APIRequestError,
	APIResponseError,
} from '@client/errors/rest';
import type {
	APIEndpointError,
	APIEndpointPayload,
	APIEndpointResponse,
	APIRequestOptions,
	HttpMethods,
} from '@client/types/api';
import axios, {
	type AxiosInstance,
	type AxiosRequestConfig,
	type AxiosResponse,
	type CreateAxiosDefaults,
} from 'axios';
import { isPresent } from './helpers';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export class APIController {
	private instances: Map<string, APIControllerInstance>;

	public constructor() {
		this.instances = new Map();
	}

	static makeRequestConfig(
		options: Partial<APIRequestOptions<any>>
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
		options: CreateAxiosDefaults = {}
	): APIControllerInstance {
		let instance = this.instances.get(baseURL);
		if (!instance) {
			const defaults: CreateAxiosDefaults = {
				baseURL,
				withCredentials: true,
				...options,
			};
			const axiosInstance = axios.create(defaults);
			instance = new APIControllerInstance(axiosInstance);
		}
		return instance;
	}

	public get default() {
		return this.to(API_BASE_URL ?? '/');
	}
}

class APIControllerInstance {
	private readonly api: AxiosInstance;

	constructor(instance: AxiosInstance) {
		this.api = instance;
	}

	private async invoke<T>(
		httpMethod: HttpMethods,
		url: string,
		...args: any[]
	): Promise<T> {
		let response: AxiosResponse<APIEndpointResponse<T>>;
		try {
			response = <any>await this.api[httpMethod].call(this.api, url, ...args);
		} catch (error) {
			if (axios.isCancel(error)) {
				throw new APIRequestCanceledError('Request timed out.');
			}
			if (axios.isAxiosError(error)) {
				const errorPayload = error.response?.data ?? {};
				const { error: name, message } = errorPayload;
				if (isPresent(name) && isPresent(message)) {
					throw new APIResponseError(message, name);
				}
			}
			throw new APIRequestError((error as Error).message);
		}
		const { data } = response.data as APIEndpointPayload<T>;
		if (isPresent(data)) {
			return data;
		}
		const { error, message } = response.data as APIEndpointError;
		throw new APIResponseError(message, error);
	}

	public async get<T, D = any>(
		url: string,
		options: Partial<APIRequestOptions<D>> = {}
	): Promise<T> {
		const requestConfig = APIController.makeRequestConfig(options);
		return this.invoke('get', url, requestConfig);
	}

	public async post<T, D>(
		url: string,
		data?: D,
		options: Partial<APIRequestOptions<D>> = {}
	): Promise<T> {
		const requestConfig = APIController.makeRequestConfig(options);
		return this.invoke('post', url, data, requestConfig);
	}

	public async put<T, D>(
		url: string,
		data?: D,
		options: Partial<APIRequestOptions<D>> = {}
	): Promise<T> {
		const requestConfig = APIController.makeRequestConfig(options);
		return this.invoke('put', url, data, requestConfig);
	}

	public async patch<T, D>(
		url: string,
		data?: D,
		options: Partial<APIRequestOptions<D>> = {}
	): Promise<T> {
		const requestConfig = APIController.makeRequestConfig(options);
		return this.invoke('patch', url, data, requestConfig);
	}

	public async delete<T, D>(
		url: string,
		options: Partial<APIRequestOptions<D>> = {}
	): Promise<T> {
		const requestConfig = APIController.makeRequestConfig(options);
		return this.invoke('delete', url, requestConfig);
	}
}

const apiController = new APIController();

export default apiController;
