import type { Questions } from './Question';
import type { ICourseTagTreeNode } from './TreeTag';
import type { IUser } from './User';

export interface ICourse {
	id: string;
	name: string;
	description: string;
	users: IUser[];
	questions: Questions;
	tagTree?: ICourseTagTreeNode;
	createdAt: string;
	updatedAt: string;
}

export type EditableCourse = Pick<ICourse, 'name' | 'description'>;

export type Courses = ICourse[];
