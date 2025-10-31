import { isPlainObject } from '~/utils/validation';
import QQueryNode from './QQueryNode';

export const questionStringArrayFields = ['plainTags'] as const;

export default class QQStringStringArrayClause extends QQueryNode {
	readonly field!: (typeof questionStringArrayFields)[number];
	readonly payload!: Record<string, any>;

	constructor(payload: Record<string, any>) {
		super();
		for (const stringArrayField of questionStringArrayFields) {
			const stringArrayPayload = payload[stringArrayField];
			if (isPlainObject(stringArrayPayload)) {
				this.field = stringArrayField;
				this.payload = stringArrayPayload;
				break;
			}
		}
		if (!this.field) {
			throw new TypeError();
		}
	}

	get query() {
		let expression;
		if (typeof this.payload.has === 'string') {
			expression = this.payload.has;
		} else if (this.payload.contains) {
			expression = { $all: this.payload.contains };
		}
		return { [this.field]: expression };
	}
}
