import { Buffer } from 'buffer';
import type { Optional } from '../types/utility';

/* SSR Client */

declare global {
	interface Window {
		__PRELOADED_STATE__?: string;
	}
}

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
		console.error('Error parsing preloaded state:', error);
		return undefined;
	}
}

/* Miscellaneous */

export function debugLog(message?: any, ...args: any[]) {
	if (import.meta.env.DEV) {
		console.debug('[Debug]', ...[message, ...args]);
	}
}

export function isPresent<T>(data: T | null | undefined): data is T {
	return data !== undefined && data !== null;
}

export function isPlainObject(object: any) {
	return object?.constructor === Object;
}
