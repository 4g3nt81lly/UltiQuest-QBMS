import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import QuestionMarkIcon from '@mui/icons-material/QuestionMark';
import SummarizeIcon from '@mui/icons-material/Summarize';
import {
	IconButton,
	List,
	ListItem,
	ListItemButton,
	ListItemDecorator,
	ListSubheader,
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
	useTreeItemUtils,
	type UseTreeItemParameters,
} from '@mui/x-tree-view';
import type { ICourse } from '@shared/types/model/Course';
import type { Nullable } from '@shared/types/utility';
import { forwardRef, type HTMLAttributes } from 'react';

export enum CourseSideNavBarTabs {
	Summary = 0,
	Questions = 1,
	Assessments = 2,
}

export type CourseSideNavBarProps = {
	selectedTab: Nullable<CourseSideNavBarTabs>;
	selectedTreeTagId?: string;
	tagTree: ICourse['tagTree'];
};

export default function CourseSideNavBar(props: CourseSideNavBarProps) {
	const { selectedTab, selectedTreeTagId, tagTree } = props;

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
					{tagTree && (
						<RichTreeView
							items={[tagTree]}
							getItemId={(item) => item.node.id}
							getItemLabel={(item) => item.node.name}
							getItemChildren={(item) => item.children}
							selectedItems={selectedTreeTagId}
							slots={{
								item: CourseTagTreeNodeItem,
							}}
						/>
					)}
				</ListItem>
			</List>
		</div>
	);
}

interface CourseTagTreeNodeItemProps
	extends Omit<UseTreeItemParameters, 'rootRef'>,
		Omit<HTMLAttributes<HTMLLIElement>, 'onFocus'> {
	selectedTreeTagId?: string;
}

const CourseTagTreeNodeItem = forwardRef(function CourseTagTreeNodeItem(
	props: CourseTagTreeNodeItemProps,
	ref: React.Ref<HTMLLIElement>
) {
	const { id, itemId, label, disabled, children, selectedTreeTagId, ...other } = props;

	const {
		getContextProviderProps,
		getRootProps,
		getContentProps,
		getIconContainerProps,
		getGroupTransitionProps,
		getDragAndDropOverlayProps,
	} = useTreeItem({ id, itemId, children, label, disabled, rootRef: ref });

	const { interactions, status } = useTreeItemUtils({ itemId, children });

	return (
		<TreeItemProvider {...getContextProviderProps()}>
			<TreeItemRoot {...getRootProps(other)}>
				<TreeItemContent status={status} className="h-9 gap-3 py-0">
					<TreeItemIconContainer {...getIconContainerProps()}>
						{status.expandable && (
							<IconButton size="sm" onClick={interactions.handleExpansion}>
								{status.expanded ? <ExpandMoreIcon /> : <ChevronRightIcon />}
							</IconButton>
						)}
					</TreeItemIconContainer>
					<TreeItemLabel>{label}</TreeItemLabel>
					<TreeItemDragAndDropOverlay {...getDragAndDropOverlayProps()} />
				</TreeItemContent>
				{children && <TreeItemGroupTransition {...getGroupTransitionProps()} />}
			</TreeItemRoot>
		</TreeItemProvider>
	);
});
