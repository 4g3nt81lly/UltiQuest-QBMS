import ConfirmModal from '@client/components/ConfirmModal';
import { deleteTreeTag, type CoursePagesDispatch } from '@client/stores/course/course.actions';
import { useCoursePageNavigate } from '@client/stores/course/hooks';
import AddIcon from '@mui/icons-material/Add';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import QuestionMarkIcon from '@mui/icons-material/QuestionMark';
import SummarizeIcon from '@mui/icons-material/Summarize';
import {
	Dropdown,
	IconButton,
	List,
	ListDivider,
	ListItem,
	ListItemButton,
	ListItemDecorator,
	ListSubheader,
	Menu,
	MenuButton,
	MenuItem,
} from '@mui/joy';
import {
	RichTreeView,
	TreeItemContent,
	TreeItemDragAndDropOverlay,
	TreeItemGroupTransition,
	TreeItemIconContainer,
	TreeItemLabel,
	TreeItemProvider,
	TreeItemRoot,
	useTreeItem,
	useTreeItemModel,
	useTreeItemUtils,
	type UseTreeItemParameters,
} from '@mui/x-tree-view';
import type { ICourse } from '@shared/types/model/Course';
import type { ICourseTagTreeNode } from '@shared/types/model/TreeTag';
import type { Nullable } from '@shared/types/utility';
import { forwardRef, useState, type HTMLAttributes } from 'react';
import { useDispatch } from 'react-redux';
import { getBasicSearchParamString, makeSearchQueryOption } from './CourseQuestionsBasicSearchInput';
import TreeTagEditorModal, { type TreeTagEditorModalProps } from './TreeTagEditorModal';

export enum CourseSideNavBarTabs {
	Summary = 0,
	Questions = 1,
	Assessments = 2,
}

export type CourseSideNavBarProps = {
	selectedTab: Nullable<CourseSideNavBarTabs>;
	selectedTreeTagId: Nullable<string>;
	tagTree: ICourse['tagTree'];
};

// TODO: Move tag tree view to a different component

export default function CourseSideNavBar(props: CourseSideNavBarProps) {
	const { selectedTab, selectedTreeTagId, tagTree } = props;

	const dispatch = useDispatch<CoursePagesDispatch>();

	const [treeTagEditStates, setTreeTagEditStates] =
		useState<Nullable<TreeTagEditorModalProps['treeTagEditStates']>>(null);
	const [treeTagDeleteStates, setTreeTagDeleteStates] =
		useState<Nullable<{ tagTreeNode: ICourseTagTreeNode; recursive: boolean }>>(null);

	const beginEditTreeTag = (tagTreeNode: ICourseTagTreeNode, insert: boolean) => {
		setTreeTagEditStates({ tagTreeNode, insert });
	};

	const promptDeleteTreeTag = (tagTreeNode: ICourseTagTreeNode, recursive: boolean) => {
		setTreeTagDeleteStates({ tagTreeNode, recursive });
	};

	const deleteTreeTags = async () => {
		if (!treeTagDeleteStates) return;
		const { tagTreeNode, recursive } = treeTagDeleteStates;
		try {
			await dispatch(deleteTreeTag({ id: tagTreeNode.node.id, recursive }));
		} catch (error) {
			// TODO: Proper error dialog
			alert(`Unable to delete tree tag: ${(error as Error).message}`);
		}
	};

	return (
		<div className="flex w-full flex-col">
			<List>
				<ListItem nested>
					<ListSubheader>Tabs</ListSubheader>
					<List>
						<ListItem>
							<ListItemButton
								selected={selectedTab === CourseSideNavBarTabs.Summary}
								onClick={() => (window.location.href = './summary')}
							>
								<ListItemDecorator>
									<SummarizeIcon />
								</ListItemDecorator>
								Summary
							</ListItemButton>
						</ListItem>
						<ListItem>
							<ListItemButton
								selected={selectedTab === CourseSideNavBarTabs.Questions}
								onClick={() => (window.location.href = './questions')}
							>
								<ListItemDecorator>
									<QuestionMarkIcon />
								</ListItemDecorator>
								Questions
							</ListItemButton>
						</ListItem>
						<ListItem>
							<ListItemButton
								selected={selectedTab === CourseSideNavBarTabs.Assessments}
								onClick={() => (window.location.href = './assessments')}
							>
								<ListItemDecorator>
									<LibraryBooksIcon />
								</ListItemDecorator>
								Assessments
							</ListItemButton>
						</ListItem>
					</List>
				</ListItem>
				<ListItem nested>
					<ListSubheader>Tags</ListSubheader>
					{tagTree ? (
						<RichTreeView
							items={[tagTree]}
							getItemId={(item) => item.node.id}
							getItemLabel={(item) => item.node.name}
							getItemChildren={(item) => item.children}
							selectedItems={selectedTreeTagId}
							slots={{ item: CourseTagTreeNodeItem as any }}
							slotProps={{
								item: {
									tagTree,
									beginEditTreeTag,
									deleteTreeTag: promptDeleteTreeTag,
								} as CourseTagTreeNodeItemProps,
							}}
						/>
					) : (
						<List>
							<ListItem>
								<ListItemButton
									onClick={() => setTreeTagEditStates({ tagTreeNode: null, insert: true })}
								>
									<ListItemDecorator>
										<AddIcon />
									</ListItemDecorator>
									Create a tag
								</ListItemButton>
							</ListItem>
						</List>
					)}
				</ListItem>
			</List>
			{treeTagEditStates && (
				<TreeTagEditorModal
					treeTagEditStates={treeTagEditStates}
					dismiss={() => setTreeTagEditStates(null)}
				/>
			)}
			<ConfirmModal
				title="Tree Tag Deletion"
				message={`Are you sure you want to ${treeTagDeleteStates?.recursive ? 'recursively ' : ''}delete the tree tag "${treeTagDeleteStates?.tagTreeNode.node.name}"? This cannot be undone.`}
				open={!!treeTagDeleteStates}
				dismiss={() => setTreeTagDeleteStates(null)}
				action={deleteTreeTags}
			/>
		</div>
	);
}

interface CourseTagTreeNodeItemProps
	extends Omit<UseTreeItemParameters, 'rootRef'>,
		Omit<HTMLAttributes<HTMLLIElement>, 'onFocus'> {
	tagTree: ICourseTagTreeNode;
	beginEditTreeTag: (tagTreeNode: ICourseTagTreeNode, insert: boolean) => void;
	deleteTreeTag: (tagTreeNode: ICourseTagTreeNode, recursive: boolean) => void;
}

const CourseTagTreeNodeItem = forwardRef(function CourseTagTreeNodeItem(
	props: CourseTagTreeNodeItemProps,
	ref: React.Ref<HTMLLIElement>
) {
	const navigateToCoursePage = useCoursePageNavigate();
	// prettier-ignore
	const {
		id, itemId, label, disabled, children,
		tagTree, beginEditTreeTag, deleteTreeTag,
		...other
	} = props;

	const [isContextMenuOpen, setIsContextMenuOpen] = useState(false);

	const tagTreeNode = useTreeItemModel<ICourseTagTreeNode>(itemId)!;
	const {
		getContextProviderProps,
		getRootProps,
		getIconContainerProps,
		getGroupTransitionProps,
		getDragAndDropOverlayProps,
	} = useTreeItem({ id, itemId, children, label, disabled, rootRef: ref });
	const { interactions, status, publicAPI } = useTreeItemUtils({ itemId, children });

	const navigateToSearchResultsPage = () => {
		navigateToCoursePage(
			getBasicSearchParamString('', [
				makeSearchQueryOption('treeTags', tagTreeNode.node.name, {
					treeTags: { contains: itemId },
				}),
			])
		);
	};

	return (
		<TreeItemProvider {...getContextProviderProps()}>
			<TreeItemRoot {...getRootProps(other)}>
				<TreeItemContent status={status} className="group h-9 gap-3 py-0 pr-0">
					<TreeItemIconContainer {...getIconContainerProps()}>
						{status.expandable && (
							<IconButton size="sm" onClick={interactions.handleExpansion}>
								{status.expanded ? <ExpandMoreIcon /> : <ChevronRightIcon />}
							</IconButton>
						)}
					</TreeItemIconContainer>
					<TreeItemLabel onClick={navigateToSearchResultsPage}>{label}</TreeItemLabel>
					<Dropdown onOpenChange={(_event, open) => setIsContextMenuOpen(open)}>
						<MenuButton size="sm" slots={{ root: IconButton }}>
							<MoreHorizIcon
								className={isContextMenuOpen ? '' : 'invisible group-hover:visible'}
								fontSize="small"
							/>
						</MenuButton>
						<Menu placement="bottom-start">
							<MenuItem>
								<ListItemDecorator>
									<ExpandMoreIcon />
								</ListItemDecorator>
								Expand all
							</MenuItem>
							<ListDivider />
							<MenuItem onClick={() => beginEditTreeTag(tagTreeNode, false)}>
								<ListItemDecorator>
									<EditIcon />
								</ListItemDecorator>
								Edit tag
							</MenuItem>
							<MenuItem onClick={() => beginEditTreeTag(tagTreeNode, true)}>
								<ListItemDecorator>
									<AddIcon />
								</ListItemDecorator>
								Insert tag
							</MenuItem>
							<ListDivider />
							<MenuItem
								variant="soft"
								color="danger"
								disabled={tagTreeNode.node.id === tagTree.node.id}
								onClick={() => deleteTreeTag(tagTreeNode, false)}
							>
								<ListItemDecorator sx={{ color: 'inherit' }}>
									<DeleteIcon />
								</ListItemDecorator>
								Delete
							</MenuItem>
							<MenuItem
								variant="soft"
								color="danger"
								onClick={() => deleteTreeTag(tagTreeNode, true)}
							>
								<ListItemDecorator sx={{ color: 'inherit' }}>
									<DeleteIcon />
								</ListItemDecorator>
								Delete all
							</MenuItem>
						</Menu>
					</Dropdown>
					<TreeItemDragAndDropOverlay {...getDragAndDropOverlayProps()} />
				</TreeItemContent>
				{children && <TreeItemGroupTransition {...getGroupTransitionProps()} />}
			</TreeItemRoot>
		</TreeItemProvider>
	);
});
