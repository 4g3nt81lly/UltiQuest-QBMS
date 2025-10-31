import { isPlainObject } from '~/utils/validation';
import QQueryNode from './QQueryNode';

export const questionStringFields = ['title', 'description', 'content'] as const;

export default class QQStringClause extends QQueryNode {
	readonly field!: (typeof questionStringFields)[number];
	readonly payload!: Record<string, any>;

	constructor(payload: Record<string, any>) {
		super();
		for (const stringField of questionStringFields) {
			const stringPayload = payload[stringField];
			if (isPlainObject(stringPayload)) {
				this.field = stringField;
				this.payload = stringPayload;
				break;
			}
		}
		if (!this.field) {
			throw new TypeError();
		}
	}

	get query() {
		let expression;
		// TODO: should not be using regex
		if (typeof this.payload.equals === 'string') {
			expression = { $eq: this.payload.equals };
		} else if (typeof this.payload.matches === 'string') {
			expression = { $regex: RegExp(this.payload.matches) };
		} else if (typeof this.payload.contains === 'string') {
			expression = { $regex: RegExp(this.payload.contains, 'i') };
		} else if (this.payload.in) {
			expression = { $in: this.payload.in };
		}
		return { [this.field]: expression };
	}
}
