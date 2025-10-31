import type { ICourseTagTreeNode } from '~/schemas/course/CourseTagTree';
import type { Optional } from '~/types/utility';

export type QQueryNodeParseOptions = {
	tagTree: Optional<ICourseTagTreeNode>;
};

export class QQueryNodeParseError extends Error {}

export default abstract class QQueryNode {
	abstract get query(): Record<string, any>;
}
