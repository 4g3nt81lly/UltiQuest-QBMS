import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import QuestionMarkIcon from '@mui/icons-material/QuestionMark';
import SummarizeIcon from '@mui/icons-material/Summarize';
import { List, ListItem, ListItemButton, ListItemDecorator } from '@mui/joy';
import { useState } from 'react';
import CourseQuestions from './CourseQuestions';
import CourseSummary from './CourseSummary';

export enum CoursePageTab {
	Summary,
	Questions,
	Assessments,
}

export default function CoursePage() {
	const [selectedTab, setSelectedTab] = useState(CoursePageTab.Summary);

	function renderSelectedTab() {
		switch (selectedTab) {
			case CoursePageTab.Summary:
				return <CourseSummary />;
			case CoursePageTab.Questions:
				return <CourseQuestions />;
			case CoursePageTab.Assessments:
				return <>Assessments</>;
		}
	}

	return (
		<div className="flex size-full overflow-y-auto">
			<List className="h-full w-[240px] max-w-[240px] min-w-[240px]">
				<ListItem>
					<ListItemButton
						selected={selectedTab === CoursePageTab.Summary}
						onClick={() => setSelectedTab(CoursePageTab.Summary)}
					>
						<ListItemDecorator>
							<SummarizeIcon />
						</ListItemDecorator>
						Summary
					</ListItemButton>
				</ListItem>
				<ListItem>
					<ListItemButton
						selected={selectedTab === CoursePageTab.Questions}
						onClick={() => setSelectedTab(CoursePageTab.Questions)}
					>
						<ListItemDecorator>
							<QuestionMarkIcon />
						</ListItemDecorator>
						Questions
					</ListItemButton>
				</ListItem>
				<ListItem>
					<ListItemButton
						selected={selectedTab === CoursePageTab.Assessments}
						onClick={() => setSelectedTab(CoursePageTab.Assessments)}
					>
						<ListItemDecorator>
							<LibraryBooksIcon />
						</ListItemDecorator>
						Assessments
					</ListItemButton>
				</ListItem>
			</List>
			<div className="w-0.5 bg-[#dde7ee]" />
			<div className="flex w-full overflow-y-scroll">{renderSelectedTab()}</div>
		</div>
	);
}
