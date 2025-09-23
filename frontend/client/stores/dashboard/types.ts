import type { ICourse } from '@shared/types/model/Course';
import type { IUser } from '@shared/types/model/User';

export type DashboardPageUser = Pick<IUser, 'id' | 'name' | 'email'> & {
	courses: DashboardPageCourses;
};

export type DashboardPageCourse = Pick<
	ICourse,
	'id' | 'name' | 'description' | 'createdAt' | 'updatedAt'
>;

export type DashboardPageCourses = DashboardPageCourse[];
