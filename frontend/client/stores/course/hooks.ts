import { useDispatch } from 'react-redux';
import {
	navigateToCoursePage,
	type CoursePagesDispatch,
} from './course.actions';

export function useCoursePageNavigate() {
	const dispatch = useDispatch<CoursePagesDispatch>();
	return (path: string) => {
		dispatch(navigateToCoursePage({ path }));
	};
}
