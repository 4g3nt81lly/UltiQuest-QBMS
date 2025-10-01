import MarkdownView from '@client/components/MarkdownEditor';
import TreeTagsGraphView, {
	flattenTagTree,
	getReactFlowNodeId,
	REACT_FLOW_ANIMATION_DURATION,
	type ITreeTagComponent,
	type TreeTagFlatNode,
} from '@client/components/TreeTagsGraphView';
import { editCourseDetails } from '@client/stores/course/summary/course-summary.slice';
import type { CourseSummaryPageDispatch } from '@client/stores/course/summary/store';
import '@mdxeditor/editor/style.css';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import StyleIcon from '@mui/icons-material/Style';
import { Accordion, AccordionDetails, AccordionSummary, Button, Chip, Typography } from '@mui/joy';
import type { ICourse } from '@shared/types/model/Course';
import type { Nullable } from '@shared/types/utility';
import { ReactFlowProvider, useReactFlow } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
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

	const allSourceTags = Array.from(
		new Set(course.questions.flatMap((question) => question.sourceTags))
	);
	const treeTagComponents: ITreeTagComponent[] = course.questions.flatMap((question) => {
		return question.treeTags.map((treeTag, index) => ({
			id: `${question.id}[${index}]`,
			name: question.title,
			root: treeTag.root,
		}));
	});
	// If two tree tags with identical name exist, keep track of the first occurrence
	const uniqueTreeTags: Record<string, string> = {};
	const totalNodeCount = treeTagComponents.reduce((count, treeTagComponent) => {
		const flatMap: Record<number, TreeTagFlatNode> = {};
		flattenTagTree(treeTagComponent.root, flatMap, 0);
		Object.values(flatMap).forEach((flatNode) => {
			const tagName = flatNode.tagNode.name;
			const tagNode = uniqueTreeTags[tagName];
			if (!tagNode) {
				const reactFlowNodeId = getReactFlowNodeId(
					treeTagComponent.id,
					flatNode.id,
					flatNode.tagNode
				);
				uniqueTreeTags[tagName] = reactFlowNodeId;
			}
		});
		return count + Object.keys(flatMap).length;
	}, 0);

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
		console.log('Saving description:', descriptionEditorContentRef.current);

		try {
			await dispatch(
				editCourseDetails({
					description: descriptionEditorContentRef.current,
				})
			);
			setIsEditingDescription(false);
		} catch {
			// Set error message
		}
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
						<MarkdownView
							contentRef={descriptionEditorContentRef}
							readOnly={!isEditingDescription}
							endDecorator={
								isEditingDescription && (
									<div className="flex justify-between">
										<Button variant="soft" color="neutral" onClick={discardDescription}>
											Cancel
										</Button>
										<Button color="success" onClick={saveDescription}>
											Save
										</Button>
									</div>
								)
							}
						/>
						{!isEditingDescription && (
							<Typography
								level="body-sm"
								className="cursor-pointer text-end underline"
								onClick={editDescription}
							>
								Edit description
							</Typography>
						)}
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
				{allSourceTags.length > 0 ? (
					<div className="flex flex-wrap gap-2">
						{allSourceTags.map((tag) => (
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
					<TreeTagsSummaryAccordion
						tagTreeCount={treeTagComponents.length}
						totalNodeCount={totalNodeCount}
						uniqueTreeTags={uniqueTreeTags}
					/>
				</div>
				{totalNodeCount > 0 && (
					<div className="inset-shadow-light flex h-[75vh] w-full rounded-md">
						<TreeTagsGraphView treeTagComponents={treeTagComponents} />
					</div>
				)}
			</ReactFlowProvider>
		</div>
	);
}

type TreeTagsAccordionProps = {
	tagTreeCount: number;
	totalNodeCount: number;
	uniqueTreeTags: Record<string, string>;
};

function TreeTagsSummaryAccordion(props: TreeTagsAccordionProps) {
	const { tagTreeCount, totalNodeCount, uniqueTreeTags } = props;
	const uniqueTreeTagEntries = Object.entries(uniqueTreeTags);

	const [isExpanded, setExpanded] = useState(false);
	const [selectedTreeTagNodeId, setSelectedTreeTagNodeId] = useState<Nullable<string>>(null);
	const reactFlow = useReactFlow();

	const zoomTo = (reactFlowNodeId: string) => {
		const reactFlowNode = reactFlow.getNode(reactFlowNodeId);
		if (!reactFlowNode) return;
		const { width, height } = reactFlow.getNodesBounds([reactFlowNode]);

		const groupNodeId = reactFlowNode.parentId;
		const groupNode = reactFlow.getNode(groupNodeId ?? ''); // No node should exist with id 0

		let baseOffset = { x: 0, y: 0 };
		if (groupNode) {
			baseOffset = groupNode.position;
		}
		if (!reactFlowNode) return;
		const { x: relativeX, y: relativeY } = reactFlowNode.position;
		const centerX = baseOffset.x + relativeX + width / 2;
		const centerY = baseOffset.y + relativeY + height / 2;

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
			{tagTreeCount} Tag Trees, {totalNodeCount} Nodes, {uniqueTreeTagEntries.length} Unique Tags
		</Typography>
	);

	return tagTreeCount > 0 ? (
		<Accordion expanded={isExpanded} onChange={handleExpand} className="w-full shrink">
			<AccordionSummary>{summaryText}</AccordionSummary>
			<AccordionDetails className="transition-all duration-500">
				<div className="my-3 flex flex-wrap gap-2">
					{uniqueTreeTagEntries.map(([tagName, reactFlowNodeId]) => (
						<Chip
							key={tagName}
							variant={selectedTreeTagNodeId === reactFlowNodeId ? 'outlined' : 'soft'}
							color={selectedTreeTagNodeId === reactFlowNodeId ? 'primary' : 'neutral'}
							onClick={() => toggleSelectedTreeTag(reactFlowNodeId)}
						>
							{tagName}
						</Chip>
					))}
				</div>
			</AccordionDetails>
		</Accordion>
	) : (
		summaryText
	);
}
