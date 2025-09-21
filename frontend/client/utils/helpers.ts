import type { Optional } from '@client/types/utility';
import { Buffer } from 'buffer';

/* SSR Client */

export function getPreloadedState<T = any>(): Optional<T> {
	const encodedState = window.__PRELOADED_STATE__;
	if (encodedState === undefined) {
		return undefined;
	}
	try {
		const decodedState = JSON.parse(
			Buffer.from(encodedState, 'base64').toString('utf-8')
		);
		delete window.__PRELOADED_STATE__;
		return decodedState;
	} catch (error) {
		console.error(error);
		return undefined;
	}
}

/* Miscellaneous */

export function debugLog(message?: any, ...args: any[]) {
	if (import.meta.env.DEV) {
		console.debug('[Debug]', ...[message, ...args]);
	}
}

export function isPresent(data: any) {
	return data !== undefined && data !== null;
}

/* API */

const ACCESS_TOKEN_KEY = 'accessToken';

export function setAccessToken(accessToken: string) {
	localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
}

export function getAccessToken() {
	return localStorage.getItem(ACCESS_TOKEN_KEY);
}
