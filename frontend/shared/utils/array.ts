export function copyArray<T>(
	source: T[],
	target: T[],
	startIndex: number = 0,
	count: number = Infinity
) {
	count = Math.min(source.length, count);
	for (let index = 0; index < count; index++) {
		const sourceElement = source[index];
		target[startIndex + index] = sourceElement;
	}
}
