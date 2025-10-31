import type { CourseSearchResultsPageStates } from '@client/stores/course/search/store';
import { useReduxSelector } from '@client/utils/hooks';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { Breadcrumbs, Link, Typography } from '@mui/joy';
import CourseResizableLayout from '../CourseResizableLayout';
import CourseSearchResults from './CourseSearchResults';

export default function CourseSearchResultsPage() {
	const course = useReduxSelector<CourseSearchResultsPageStates, 'course'>('course');
	const defaultLayout = useReduxSelector<CourseSearchResultsPageStates, 'defaultLayout'>(
		'defaultLayout'
	);
	const questions = useReduxSelector<CourseSearchResultsPageStates, 'questions'>('questions');

	return (
		<div className="flex flex-col">
			<Breadcrumbs
				component="div"
				separator={<ChevronRightIcon color="disabled" />}
				className="sticky top-0 z-10000 gap-1 bg-white"
			>
				<Link href="/dashboard" color="neutral">
					Dashboard
				</Link>
				<Link href={`/course/${course.id}/questions`} color="neutral">
					{course.name}
				</Link>
				<Typography color="neutral">
					Search Results: {questions.length} question{questions.length === 1 ? '' : 's'}
				</Typography>
			</Breadcrumbs>

			<CourseResizableLayout
				course={course}
				defaultLayout={defaultLayout}
				selectedTab={null}
				selectedTreeTagId={null}
			>
				<CourseSearchResults questions={questions} />
			</CourseResizableLayout>
		</div>
	);
}
