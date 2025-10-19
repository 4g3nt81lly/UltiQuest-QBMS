import MarkdownView from '@client/components/MarkdownView';
import TagTreeEditor, {
	REACT_FLOW_ANIMATION_DURATION,
	type TagTreeEditorProps,
	type TreeTagReactFlowNode,
} from '@client/components/TagTree/TagTreeEditor';
import { editCourseDetails } from '@client/stores/course/summary/course-summary.slice';
import type { CourseSummaryPageDispatch } from '@client/stores/course/summary/store';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import StyleIcon from '@mui/icons-material/Style';
import { Accordion, AccordionDetails, AccordionSummary, Button, Chip, Typography } from '@mui/joy';
import type { ICourse } from '@shared/types/model/Course';
import type { ITreeTagNode, TagTreeEditPayload } from '@shared/types/model/TreeTag';
import type { Nullable, Optional } from '@shared/types/utility';
import apiController from '@shared/utils/APIController';
import { ReactFlowProvider, useReactFlow } from '@xyflow/react';
import { StatusCodes } from 'http-status-codes';
import { useRef, useState, type SyntheticEvent } from 'react';
import { useDispatch } from 'react-redux';

export type CourseSummaryProps = {
	course: ICourse;
};

export default function CourseSummary({ course }: CourseSummaryProps) {
	const dispatch = useDispatch<CourseSummaryPageDispatch>();

	const descriptionEditorContentRef = useRef<string>(course.description);
	const [isEditingDescription, setIsEditingDescription] = useState(false);
	const descriptionIsEmpty = !course.description?.trim();

	const allPlainTags = Array.from(
		new Set(course.questions.flatMap((question) => question.plainTags))
	);

	const editDescription = () => {
		setIsEditingDescription(true);
	};

	const discardDescription = () => {
		// TODO: Confirmation message if edited
		descriptionEditorContentRef.current = course.description;
		setIsEditingDescription(false);
	};

	const saveDescription = async () => {
		if (!isEditingDescription) return;

		try {
			await dispatch(
				editCourseDetails({
					description: descriptionEditorContentRef.current,
				})
			);
			setIsEditingDescription(false);
		} catch {
			// TODO: Set error message
		}
	};

	const saveTagTree: TagTreeEditorProps['saveTagTree'] = async (payload, updateUserNodeIds) => {
		let newTagTreeNodes = {};
		let error: Optional<string>;
		try {
			newTagTreeNodes = await apiController.default.put<
				Record<string, ITreeTagNode>,
				{ tagTree: Nullable<TagTreeEditPayload> }
			>(
				`/course/${course.id}`,
				{
					tagTree: payload,
				},
				{
					expectedStatusCodes: [StatusCodes.OK],
				}
			);
		} catch (err: any) {
			// TODO: Proper error handling
			error = (err as Error).message;
		}
		updateUserNodeIds(newTagTreeNodes, error);
	};

	return (
		<div className="flex h-fit w-full flex-col gap-3 px-15 py-10">
			<Typography level="h2" className="mb-3">
				{course.name}
			</Typography>
			<div className="flex flex-col">
				{descriptionIsEmpty && !isEditingDescription ? (
					<div className="flex justify-between">
						<Typography level="body-sm" textColor="text.tertiary">
							No description.
						</Typography>
						<Typography
							level="body-sm"
							className="cursor-pointer text-end underline"
							onClick={editDescription}
						>
							Add description
						</Typography>
					</div>
				) : (
					<>
						<div
							className={`h-full max-h-[50vh] ${isEditingDescription ? 'rounded-xl bg-gray-50 p-3' : ''}`}
						>
							<MarkdownView
								contentRef={descriptionEditorContentRef}
								readOnly={!isEditingDescription}
							/>
							{isEditingDescription ? (
								<div className="sticky flex justify-between">
									<Button variant="soft" color="neutral" onClick={discardDescription}>
										Cancel
									</Button>
									<Button color="success" onClick={saveDescription}>
										Save
									</Button>
								</div>
							) : (
								<Typography
									level="body-sm"
									className="cursor-pointer text-end underline"
									onClick={editDescription}
								>
									Edit description
								</Typography>
							)}
						</div>
					</>
				)}
			</div>
			<div className="flex gap-3">
				<MenuBookIcon fontSize="small" className="text-gray-400" />
				<Typography fontWeight="md">{course.questions.length} Questions</Typography>
			</div>
			{/* TODO: Tag chips navigate to questions page filtered by selected tag */}
			<div className="flex gap-3">
				<StyleIcon fontSize="small" className="text-gray-400" />
				{allPlainTags.length > 0 ? (
					<div className="flex flex-wrap gap-2">
						{allPlainTags.map((tag) => (
							<Chip key={tag}>{tag}</Chip>
						))}
					</div>
				) : (
					<Typography textColor="text.tertiary">No tags.</Typography>
				)}
			</div>

			<ReactFlowProvider>
				<div className="flex gap-3">
					<AccountTreeIcon fontSize="small" className="text-gray-400" />
					<TreeTagsSummaryAccordion />
				</div>
				<div className="inset-shadow-light flex h-[55vh] w-full rounded-md">
					<TagTreeEditor tagTree={course.tagTree} saveTagTree={saveTagTree} />
				</div>
			</ReactFlowProvider>
		</div>
	);
}

type TreeTagsAccordionProps = {};

function TreeTagsSummaryAccordion(props: TreeTagsAccordionProps) {
	const [isExpanded, setExpanded] = useState(false);
	const [selectedTreeTagNodeId, setSelectedTreeTagNodeId] = useState<Nullable<string>>(null);
	const reactFlow = useReactFlow<TreeTagReactFlowNode>();

	const reactFlowNodes = reactFlow.getNodes();

	const zoomTo = (reactFlowNodeId: string) => {
		const reactFlowNode = reactFlow.getNode(reactFlowNodeId);
		if (!reactFlowNode) return;
		const { width, height } = reactFlow.getNodesBounds([reactFlowNode]);

		const { x, y } = reactFlowNode.position;
		const centerX = x + width / 2;
		const centerY = y + height / 2;

		reactFlow.setCenter(centerX, centerY, { zoom: 1.2, duration: REACT_FLOW_ANIMATION_DURATION });
	};

	const toggleSelectedTreeTag = (reactFlowNodeId: string) => {
		if (selectedTreeTagNodeId === reactFlowNodeId) {
			setSelectedTreeTagNodeId(null);
			reactFlow.fitView({ duration: REACT_FLOW_ANIMATION_DURATION });
		} else {
			setSelectedTreeTagNodeId(reactFlowNodeId);
			zoomTo(reactFlowNodeId);
		}
	};

	const handleExpand = (_event: SyntheticEvent, expanded: boolean) => {
		if (!expanded && selectedTreeTagNodeId) {
			toggleSelectedTreeTag(selectedTreeTagNodeId);
		}
		setExpanded(expanded);
	};

	const summaryText = (
		<Typography level="body-md" fontWeight="md">
			{reactFlowNodes.length} Tags
		</Typography>
	);

	return reactFlowNodes.length > 0 ? (
		<Accordion expanded={isExpanded} onChange={handleExpand} className="w-full shrink">
			<AccordionSummary>{summaryText}</AccordionSummary>
			<AccordionDetails className="transition-all duration-500">
				<div className="my-3 flex flex-wrap gap-2">
					{reactFlowNodes.flatMap((reactFlowNode) => {
						if (!reactFlowNode.data.tagNode) {
							// Exclude new nodes that have not been committed
							return;
						}
						const reactFlowNodeId = reactFlowNode.id;
						return (
							<Chip
								key={reactFlowNodeId}
								variant={selectedTreeTagNodeId === reactFlowNodeId ? 'outlined' : 'soft'}
								color={selectedTreeTagNodeId === reactFlowNodeId ? 'primary' : 'neutral'}
								onClick={() => toggleSelectedTreeTag(reactFlowNodeId)}
							>
								{reactFlowNode.data.label}
							</Chip>
						);
					})}
				</div>
			</AccordionDetails>
		</Accordion>
	) : (
		summaryText
	);
}
