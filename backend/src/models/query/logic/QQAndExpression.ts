import type { QuestionQueryAndExpressionPayload } from '~/schemas/course/get-course.schema';
import QQueryNode from '../QQueryNode';
import { QQueryUtility } from '../QQueryUtility';

export default class QQAndExpression extends QQueryNode {
	clauses: QQueryNode[];

	constructor(payload: Partial<QuestionQueryAndExpressionPayload>) {
		super();
		if (!payload.and) {
			throw new TypeError();
		}
		this.clauses = payload.and.map(QQueryUtility.parse);
	}

	get query() {
		return { $and: this.clauses.map((clause) => clause.query) };
	}
}
