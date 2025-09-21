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

const API_BASE_URL = import.meta.env.VITE_API_URL;

export class APIController {
	private _api: AxiosInstance;

	public constructor(options: CreateAxiosDefaults = {}) {
		const defaults: CreateAxiosDefaults = {
			withCredentials: true,
		};
		if (API_BASE_URL) {
			defaults.baseURL = API_BASE_URL;
		}
		this._api = axios.create({ ...defaults, ...options });
	}

	private static makeRequestConfig(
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

	private async invoke<T>(
		httpMethod: HttpMethods,
		url: string,
		...args: any[]
	): Promise<T> {
		let response: AxiosResponse<APIEndpointResponse<T>>;
		try {
			response = <any>await this._api[httpMethod].call(this._api, url, ...args);
		} catch (error) {
			if (axios.isCancel(error)) {
				throw new APIRequestCanceledError('Request timed out.');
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

	public get api() {
		// FIXME: simply expose this field for now rather than writing a full wrapper
		return this._api;
	}
}

const apiController = new APIController();

export default apiController;
