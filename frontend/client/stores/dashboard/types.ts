import type { IQuestion } from '../question/types';

export type Courses = ICourse[];

export interface ICourse {
	id: string;
	name: string;
	description: string;
	questions: IQuestion[];
	createdAt: string;
	updatedAt: string;
}
