import { isPlainObject } from '~/utils/validation';
import QQueryNode from './QQueryNode';

export const questionEnumFields = ['contentType', 'source'] as const;

export default class QQEnumClause extends QQueryNode {
	readonly field!: (typeof questionEnumFields)[number];
	readonly payload!: Record<string, any>;

	constructor(payload: Record<string, any>) {
		super();
		for (const enumField of questionEnumFields) {
			const enumPayload = payload[enumField];
			if (isPlainObject(enumPayload)) {
				this.field = enumField;
				this.payload = enumPayload;
				break;
			}
		}
		if (!this.field) {
			throw new TypeError();
		}
	}

	get query() {
		let expression;
		if (Number.isInteger(this.payload.is)) {
			expression = { $eq: this.payload.is };
		} else if (this.payload.anyOf) {
			expression = { $in: this.payload.anyOf };
		}
		return { [this.field]: expression };
	}
}
