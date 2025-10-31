import ConfirmModal from '@client/components/ConfirmModal';
import { editQuestion } from '@client/stores/question/question.slice';
import type { QuestionPageDispatch, QuestionPageStates } from '@client/stores/question/store';
import { useReduxSelector } from '@client/utils/hooks';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import CheckIcon from '@mui/icons-material/Check';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ClearIcon from '@mui/icons-material/Clear';
import StyleIcon from '@mui/icons-material/Style';
import {
	Autocomplete,
	Breadcrumbs,
	Chip,
	ChipDelete,
	IconButton,
	Link,
	Tab,
	TabList,
	TabPanel,
	Tabs,
	Typography,
} from '@mui/joy';
import { QuestionSourceType } from '@shared/types/model/Question';
import type { ITreeTagNode } from '@shared/types/model/TreeTag';
import type { Nullable } from '@shared/types/utility';
import { useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import PLFileEditor from './PLFileEditor';
import QuestionContentEditor from './QuestionContentEditor';
import QuestionReadmeView from './QuestionReadmeView';
import QuestionSettings from './QuestionSettings';

export enum QuestionPageTabs {
	Readme = 'README',
	ContentEditor = 'Description for AI',
	TreeTagEditor = 'Tree Tag Editor',
	Settings = 'Settings',
	PLPreview = 'PL Preview',
	PLFileEditor = 'PL question.html',
}

// TODO: Move plain/tree tag editing to their own components

export default function QuestionPage() {
	const dispatch = useDispatch<QuestionPageDispatch>();
	const course = useReduxSelector<QuestionPageStates, 'course'>('course');
	const question = useReduxSelector<QuestionPageStates, 'question'>('question');

	const [selectedTab, setSelectedTab] = useState(QuestionPageTabs.Readme);
	const [plainTagToRemove, setPlainTagToRemove] = useState<Nullable<string>>(null);
	const [isEditingTreeTags, setIsEditingTreeTags] = useState(false);
	const [treeTagToRemove, setTreeTagToRemove] = useState<Nullable<string>>(null);

	const selectedTreeTags = useRef<ITreeTagNode[]>(question.treeTags);

	const handleDeletePlainTag = () => {
		if (!plainTagToRemove) return;
		const newPlainTags = question.plainTags.filter((plainTag) => plainTag !== plainTagToRemove);
		dispatch(editQuestion({ plainTags: newPlainTags }));
	};

	const handleDeleteTreeTag = () => {
		if (!treeTagToRemove) return;
		const newTreeTagIds = question.treeTags.flatMap((treeTag) =>
			treeTag.id === treeTagToRemove ? [] : treeTag.id
		);
		dispatch(editQuestion({ treeTags: newTreeTagIds }));
	};

	const beginSelectTreeTags = () => {
		selectedTreeTags.current = question.treeTags;
		setIsEditingTreeTags(true);
	};

	const discardSelectedTreeTags = () => {
		setIsEditingTreeTags(false);
		selectedTreeTags.current = question.treeTags;
	};

	const saveSelectedTreeTags = async () => {
		if (!isEditingTreeTags) return;
		const newSelectedTreeTags = selectedTreeTags.current.map((treeTag) => treeTag.id);
		try {
			await dispatch(editQuestion({ treeTags: newSelectedTreeTags }));
			setIsEditingTreeTags(false);
		} catch (error) {
			console.error('Failed to save selected tree tags:', error);
			alert(`Unable to save selected tree tags: ${(error as Error).message}`);
		}
	};

	const getTreeTagOptions = () => {
		if (!course.tagTree) {
			return [];
		}
		const options: ITreeTagNode[] = [];
		const nodeQueue = [course.tagTree];
		for (let index = 0; index < nodeQueue.length; index++) {
			const node = nodeQueue[index];
			options.push(node.node);
			nodeQueue.push(...node.children);
		}
		return options;
	};

	return (
		<div className="flex h-screen flex-col">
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

			<div className="flex max-h-[calc(100%-theme(space.20)-theme(space.2))] grow flex-col gap-3 px-10 py-5">
				<Typography level="h2">{question.title}</Typography>
				<div className="flex justify-between gap-3">
					<div className="flex gap-3">
						<StyleIcon fontSize="small" className="text-gray-400" />
						{question.plainTags.length > 0 ? (
							<div className="mb-1 flex flex-wrap gap-2">
								{question.plainTags.map((plainTag) => (
									<Chip
										key={plainTag}
										slotProps={{ root: { className: 'group' } }}
										endDecorator={
											<ChipDelete
												slotProps={{
													root: {
														className: 'hidden group-hover:flex group-hover:ml-0.5 transition-all',
													},
												}}
												onDelete={() => setPlainTagToRemove(plainTag)}
											/>
										}
									>
										{plainTag}
									</Chip>
								))}
							</div>
						) : (
							<Typography textColor="text.tertiary">No tags.</Typography>
						)}
					</div>
					{/* TODO: Edit plain tags with combo-box */}
					<Typography level="body-sm" className="cursor-pointer text-end underline">
						Edit PL tags
					</Typography>
				</div>
				<div className="flex justify-between gap-3">
					<div className="flex w-full gap-3">
						<AccountTreeIcon fontSize="small" className="text-gray-400" />
						{isEditingTreeTags ? (
							<Autocomplete
								multiple
								placeholder="Tree Tags"
								options={getTreeTagOptions()}
								getOptionLabel={(node) => node.name}
								defaultValue={question.treeTags}
								isOptionEqualToValue={(lhs, rhs) => lhs.id === rhs.id}
								onChange={(_event, treeTags) => (selectedTreeTags.current = treeTags)}
								disableCloseOnSelect
								className="w-full"
							/>
						) : question.treeTags.length > 0 ? (
							<div className="mb-1 flex flex-wrap gap-2">
								{question.treeTags.map((treeTag) => (
									<Chip
										key={treeTag.id}
										slotProps={{ root: { className: 'group' } }}
										endDecorator={
											<ChipDelete
												slotProps={{
													root: {
														className: 'hidden group-hover:flex group-hover:ml-0.5 transition-all',
													},
												}}
												onDelete={() => setTreeTagToRemove(treeTag.id)}
											/>
										}
									>
										{treeTag.name}
									</Chip>
								))}
							</div>
						) : (
							<Typography textColor="text.tertiary">No tree tags.</Typography>
						)}
					</div>
					{isEditingTreeTags ? (
						<div className="flex">
							<IconButton onClick={discardSelectedTreeTags}>
								<ClearIcon />
							</IconButton>
							<IconButton onClick={saveSelectedTreeTags}>
								<CheckIcon />
							</IconButton>
						</div>
					) : (
						<Typography
							level="body-sm"
							className="cursor-pointer text-end whitespace-nowrap underline"
							onClick={beginSelectTreeTags}
						>
							Edit tree tags
						</Typography>
					)}
				</div>

				<Tabs
					value={selectedTab}
					onChange={(_event, value) => setSelectedTab(value as QuestionPageTabs)}
					className="max-h-[80%] grow bg-white"
				>
					<TabList>
						{[
							QuestionPageTabs.Readme,
							QuestionPageTabs.ContentEditor,
							// QuestionPageTabs.TreeTagEditor,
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
					<TabPanel value={QuestionPageTabs.Readme} className="overflow-y-auto p-0">
						<QuestionReadmeView question={question} />
					</TabPanel>
					<TabPanel
						value={QuestionPageTabs.ContentEditor}
						className="max-h-full overflow-y-auto p-0"
					>
						<QuestionContentEditor question={question} />
					</TabPanel>
					{/* <TabPanel value={QuestionPageTabs.TreeTagEditor} className="px-0">
						<QuestionTagTreeEditor question={question} />
					</TabPanel> */}
					<TabPanel value={QuestionPageTabs.Settings}>
						<QuestionSettings />
					</TabPanel>

					<TabPanel value={QuestionPageTabs.PLPreview} className="h-full p-0">
						<iframe className="size-full border-0" src={`/pl/question/${question.metadata.qid}`} />
					</TabPanel>
					<TabPanel value={QuestionPageTabs.PLFileEditor}>
						<PLFileEditor />
					</TabPanel>
				</Tabs>

				<ConfirmModal
					title="Plain Tag Deletion"
					message={`Are you sure you want to delete the plain tag "${plainTagToRemove}"? This cannot be undone.`}
					open={!!plainTagToRemove}
					dismiss={() => setPlainTagToRemove(null)}
					action={handleDeletePlainTag}
				/>
				<ConfirmModal
					title="Tree Tag Deletion"
					message={`Are you sure you want to delete the tree tag "${treeTagToRemove}"? This cannot be undone.`}
					open={!!treeTagToRemove}
					dismiss={() => setTreeTagToRemove(null)}
					action={handleDeleteTreeTag}
				/>
			</div>
		</div>
	);
}
