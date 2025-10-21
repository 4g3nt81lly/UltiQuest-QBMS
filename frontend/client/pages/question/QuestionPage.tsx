import type { QuestionPageStates } from '@client/stores/question/store';
import { useReduxSelector } from '@client/utils/hooks';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { Breadcrumbs, Chip, Link, Tab, TabList, TabPanel, Tabs, Typography } from '@mui/joy';
import { QuestionSourceType } from '@shared/types/model/Question';
import { useState, type SyntheticEvent } from 'react';
import PLFileEditor from './PLFileEditor';
import QuestionContentEditor from './QuestionContentEditor';
import QuestionReadmeView from './QuestionReadmeView';
import QuestionSettings from './QuestionSettings';
import QuestionTagTreeEditor from './QuestionTagTreeEditor';

export enum QuestionPageTabs {
	Readme = 'README',
	ContentEditor = 'Content',
	TreeTagEditor = 'Tree Tag Editor',
	Settings = 'Settings',
	PLPreview = 'PrairieLearn Preview',
	PLFileEditor = 'Edit question.html',
}

export default function QuestionPage() {
	const course = useReduxSelector<QuestionPageStates, 'course'>('course');
	const question = useReduxSelector<QuestionPageStates, 'question'>('question');

	const [selectedTab, setSelectedTab] = useState(QuestionPageTabs.Readme);

	const handleResizeIFrame = (event: SyntheticEvent<HTMLIFrameElement>) => {
		const iframe = event.currentTarget;
		iframe.style.height = iframe.contentDocument!.body.scrollHeight + 'px';
	};

	return (
		<div className="flex flex-col">
			<Breadcrumbs
				separator={<ChevronRightIcon color="disabled" />}
				className="sticky top-0 z-10000 gap-1 bg-white"
			>
				<Link href="/dashboard" color="neutral">
					Dashboard
				</Link>
				<Link href="../questions" color="neutral">
					{course.name}
				</Link>
				<Typography color="neutral">{question.title}</Typography>
			</Breadcrumbs>

			<div className="flex h-full flex-col gap-3 px-10 py-5">
				<Typography level="h2">{question.title}</Typography>
				{question.plainTags.length > 0 && (
					<div className="mb-1 flex flex-wrap gap-2">
						{question.plainTags.map((tag) => (
							<Chip key={tag}>{tag}</Chip>
						))}
					</div>
				)}

				<Tabs
					value={selectedTab}
					onChange={(_event, value) => setSelectedTab(value as QuestionPageTabs)}
					className="h-full bg-white"
				>
					<TabList>
						{[
							QuestionPageTabs.Readme,
							QuestionPageTabs.ContentEditor,
							QuestionPageTabs.TreeTagEditor,
							QuestionPageTabs.Settings,
						].map((tabLabel) => (
							<Tab key={tabLabel} value={tabLabel}>
								{tabLabel}
							</Tab>
						))}
						{question.source === QuestionSourceType.PRAIRIELEARN &&
							[QuestionPageTabs.PLPreview, QuestionPageTabs.PLFileEditor].map(
								(plQuestionTabLabel) => (
									<Tab key={plQuestionTabLabel} value={plQuestionTabLabel}>
										{plQuestionTabLabel}
									</Tab>
								)
							)}
					</TabList>
					<TabPanel value={QuestionPageTabs.Readme} className="p-0">
						<QuestionReadmeView question={question} />
					</TabPanel>
					<TabPanel value={QuestionPageTabs.ContentEditor} className="p-0">
						<QuestionContentEditor question={question} />
					</TabPanel>
					<TabPanel value={QuestionPageTabs.TreeTagEditor} className="px-0">
						<QuestionTagTreeEditor question={question} />
					</TabPanel>
					<TabPanel value={QuestionPageTabs.Settings}>
						<QuestionSettings />
					</TabPanel>

					<TabPanel value={QuestionPageTabs.PLPreview} className="h-full p-0">
						<iframe
							className="size-full border-0"
							src={`/pl/question/${question.metadata.qid}`}
							onLoad={handleResizeIFrame}
						/>
					</TabPanel>
					<TabPanel value={QuestionPageTabs.PLFileEditor}>
						<PLFileEditor />
					</TabPanel>
				</Tabs>
			</div>
		</div>
	);
}
