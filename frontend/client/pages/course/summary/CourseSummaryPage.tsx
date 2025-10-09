import type { CourseSummaryPageStates } from '@client/stores/course/summary/store';
import { useReduxSelector } from '@client/utils/hooks';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import QuestionMarkIcon from '@mui/icons-material/QuestionMark';
import SummarizeIcon from '@mui/icons-material/Summarize';
import {
	Breadcrumbs,
	Link,
	List,
	ListItem,
	ListItemButton,
	ListItemDecorator,
	Typography,
} from '@mui/joy';
import CourseSummary from './CourseSummary';

// TODO: Add navigation bar

export default function CourseSummaryPage() {
	const course = useReduxSelector<CourseSummaryPageStates>('course');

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

			<div className="flex size-full overflow-y-auto">
				<List className="sticky top-0 h-full w-[240px] max-w-[240px] min-w-[240px]">
					<ListItem>
						<ListItemButton onClick={() => (window.location.href = './summary')} selected>
							<ListItemDecorator>
								<SummarizeIcon />
							</ListItemDecorator>
							Summary
						</ListItemButton>
					</ListItem>
					<ListItem>
						<ListItemButton onClick={() => (window.location.href = './questions')}>
							<ListItemDecorator>
								<QuestionMarkIcon />
							</ListItemDecorator>
							Questions
						</ListItemButton>
					</ListItem>
					<ListItem>
						<ListItemButton onClick={() => (window.location.href = './assessments')}>
							<ListItemDecorator>
								<LibraryBooksIcon />
							</ListItemDecorator>
							Assessments
						</ListItemButton>
					</ListItem>
				</List>
				<div className="w-0.5 bg-[#dde7ee]" />
				<div className="flex h-[94vh] w-full overflow-y-scroll">
					<CourseSummary course={course} />
				</div>
			</div>
		</div>
	);
}
