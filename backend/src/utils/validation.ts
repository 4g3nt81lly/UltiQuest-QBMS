export function isPlainObject(object: any) {
	return object?.constructor === Object;
}
