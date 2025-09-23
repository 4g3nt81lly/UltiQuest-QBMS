import type { Courses } from './Course';

export interface IUser {
	id: string;
	name: string;
	email: string;
	courses: Courses;
}
