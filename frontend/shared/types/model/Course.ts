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

export type Courses = ICourse[];
