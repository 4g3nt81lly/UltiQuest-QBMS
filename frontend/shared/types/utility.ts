export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;

export type Sync<Callback extends (this: any, ...args: any) => any> = (
	this: ThisParameterType<Callback>,
	...args: Parameters<Callback>
) => Awaited<ReturnType<Callback>>;
export type Async<Callback extends (this: any, ...args: any) => any> = (
	this: ThisParameterType<Callback>,
	...args: Parameters<Callback>
) => Promise<ReturnType<Callback>>;

export type AnyCallback<Callback extends (...args: any) => any> =
	| Callback
	| Async<Callback>;
