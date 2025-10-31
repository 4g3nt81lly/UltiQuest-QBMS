import type { QuestionQueryNotExpressionPayload } from '~/schemas/course/get-course.schema';
import QQueryNode from '../QQueryNode';
import { QQueryUtility } from '../QQueryUtility';

export default class QQNotExpression extends QQueryNode {
	clause: QQueryNode;

	constructor(payload: Partial<QuestionQueryNotExpressionPayload>) {
		super();
		if (!payload.not) {
			throw new TypeError();
		}
		this.clause = QQueryUtility.parse(payload.not);
	}

	get query() {
		return { $nor: [this.clause.query] };
	}
}
