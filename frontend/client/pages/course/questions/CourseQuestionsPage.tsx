import { CourseSideNavBarTabs } from '@client/pages/course/CourseSideNavBar';
import type { CourseQuestionsPageStates } from '@client/stores/course/questions/store';
import { useReduxSelector } from '@client/utils/hooks';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { Breadcrumbs, Link, Typography } from '@mui/joy';
import CourseResizableLayout from '../CourseResizableLayout';
import CourseQuestions from './CourseQuestions';

export default function CourseQuestionsPage() {
	const course = useReduxSelector<CourseQuestionsPageStates, 'course'>('course');
	const defaultLayout = useReduxSelector<CourseQuestionsPageStates, 'defaultLayout'>(
		'defaultLayout'
	);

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
				<Typography color="neutral">Questions</Typography>
			</Breadcrumbs>

			<CourseResizableLayout
				course={course}
				defaultLayout={defaultLayout}
				selectedTab={CourseSideNavBarTabs.Questions}
				selectedTreeTagId={null}
			>
				<CourseQuestions course={course} />
			</CourseResizableLayout>
		</div>
	);
}
