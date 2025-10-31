import type { QuestionQueryAnyPayload } from '~/schemas/course/get-course.schema';
import QQAndExpression from './logic/QQAndExpression';
import QQNotExpression from './logic/QQNotExpression';
import QQOrExpression from './logic/QQOrExpression';
import QQEnumClause from './QQEnumClause';
import QQStringStringArrayClause from './QQStringArrayClause';
import QQStringClause from './QQStringClause';
import QQTreeTagClause from './QQTreeTagClause';
import type QQueryNode from './QQueryNode';
import { QQueryNodeParseError } from './QQueryNode';

export class QQueryUtility {
	static readonly questionQueryNodeConstructor: (new (
		payload: Record<string, any>
	) => QQueryNode)[] = [
		// Try clauses first
		QQStringClause,
		QQEnumClause,
		QQStringStringArrayClause,
		QQTreeTagClause,
		// Then try logical expressions
		QQNotExpression,
		QQOrExpression,
		QQAndExpression,
	];

	static parse(payload: QuestionQueryAnyPayload): QQueryNode {
		for (const constructor of QQueryUtility.questionQueryNodeConstructor) {
			try {
				return new constructor(payload);
			} catch (error) {
				if (error instanceof TypeError) {
					continue;
				}
				throw error;
			}
		}
		throw new QQueryNodeParseError();
	}
}
