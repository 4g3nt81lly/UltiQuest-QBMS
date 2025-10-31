import { isPlainObject } from '~/utils/validation';
import QQueryNode from './QQueryNode';

export default class QQTreeTagClause extends QQueryNode {
	readonly payload!: Record<string, any>;

	constructor(payload: Record<string, any>) {
		super();
		if (isPlainObject(payload.treeTags)) {
			this.payload = payload.treeTags;
		} else {
			throw new TypeError();
		}
	}

	get query() {
		let expression;
		if (typeof this.payload.contains === 'string') {
			expression = this.payload.contains;
		} else if (Array.isArray(this.payload.contains)) {
			expression = { $all: this.payload.contains };
		} else if (typeof this.payload.ancestorOf === 'string') {
			// TODO: Contains any tree tag that is an ancestor of the given tree tag
		} else if (Array.isArray(this.payload.ancestorOf)) {
			// TODO: Contains any tree tag that is the common ancestor of the given tree tags
		} else if (typeof this.payload.descendantOf === 'string') {
			// TODO: Contains any tree tag that is a descendant of the given tree tag
		} else if (Array.isArray(this.payload.descendantOf)) {
			// TODO: Contains any tree tag that is the descendant of ANY one of the given tree tags
		} else if (typeof this.payload.siblingTo === 'string') {
			// TODO: Contains any tree tag that is a sibling to the given tree tag
		} else if (Array.isArray(this.payload.siblingTo)) {
			// TODO: Contains any tree tag that is sibling to ANY of the given tree tags
		}
		return { treeTags: expression };
	}
}
