export function copyArray<T>(
	source: Iterable<T>,
	target: T[],
	startIndex: number = 0,
	count: number = Infinity
) {
	let index = 0;
	for (const element of source) {
		target[startIndex + index++] = element;
		if (--count === 0) {
			return;
		}
	}
}
