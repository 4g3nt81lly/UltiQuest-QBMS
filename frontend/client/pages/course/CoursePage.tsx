import type { CoursePageStates } from '@client/stores/course/store';
import { useReduxSelector } from '@client/utils/hooks';

export default function CoursePage() {
	const course = useReduxSelector<CoursePageStates>('course');
	return <div>Course {course.id}</div>;
}
