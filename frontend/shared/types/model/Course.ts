import type { IQuestion } from './Question';
import type { IUser } from './User';

export interface ICourse {
	id: string;
	name: string;
	description: string;
	users: IUser[];
	questions: IQuestion[];
	createdAt: string;
	updatedAt: string;
}

export type EditableCourse = Pick<ICourse, 'name' | 'description'>;

export type Courses = ICourse[];
