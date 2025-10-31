import type { QuestionQueryOrExpressionPayload } from '~/schemas/course/get-course.schema';
import QQueryNode from '../QQueryNode';
import { QQueryUtility } from '../QQueryUtility';

export default class QQOrExpression extends QQueryNode {
	clauses: QQueryNode[];

	constructor(payload: Partial<QuestionQueryOrExpressionPayload>) {
		super();
		if (!payload.or) {
			throw new TypeError();
		}
		this.clauses = payload.or.map(QQueryUtility.parse);
	}

	get query() {
		return { $or: this.clauses.map((clause) => clause.query) };
	}
}
