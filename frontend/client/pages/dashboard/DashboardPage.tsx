import type { DashboardPageStates } from '@client/stores/dashboard/store';
import { useReduxSelector } from '@client/utils/hooks';

export default function DashboardPage() {
	const courses = useReduxSelector<DashboardPageStates>('courses');

	return (
		<div className="flex flex-col">
			<h1>Courses</h1>
			<div className="flex flex-col gap-1">
				{courses.map((course) => (
					<a key={course.id} href={`/course/${course.id}/summary`}>
						<span>{course.name}</span>
					</a>
				))}
			</div>
		</div>
	);
}
