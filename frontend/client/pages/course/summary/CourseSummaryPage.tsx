import type { CourseSummaryPageStates } from '@client/stores/course/summary/store';
import { useReduxSelector } from '@client/utils/hooks';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { Breadcrumbs, Link, Typography } from '@mui/joy';
import CourseResizableLayout from '../CourseResizableLayout';
import { CourseSideNavBarTabs } from '../CourseSideNavBar';
import CourseSummary from './CourseSummary';

// TODO: Add navigation bar

export default function CourseSummaryPage() {
	const course = useReduxSelector<CourseSummaryPageStates, 'course'>('course');
	const defaultLayout = useReduxSelector<CourseSummaryPageStates, 'defaultLayout'>('defaultLayout');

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
				<Link href="./summary" color="neutral">
					{course.name}
				</Link>
				<Typography color="neutral">Summary</Typography>
			</Breadcrumbs>

			<CourseResizableLayout
				course={course}
				defaultLayout={defaultLayout}
				selectedTab={CourseSideNavBarTabs.Summary}
			>
				<CourseSummary course={course} />
			</CourseResizableLayout>
		</div>
	);
}
