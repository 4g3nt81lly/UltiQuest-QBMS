import type { DashboardPageStates } from '@client/stores/dashboard/store';
import { useReduxSelector } from '@client/utils/hooks';

export default function DashboardPage() {
	const courses = useReduxSelector<DashboardPageStates>('courses');

	return (
		<div className="flex flex-col">
			<h1>Questions</h1>
			<div className="flex flex-col gap-1">
				{courses.map((course) => (
					<span key={course.id}>{course.name}</span>
				))}
			</div>
		</div>
	);
}
