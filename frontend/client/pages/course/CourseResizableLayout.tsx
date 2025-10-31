import type { ICourse } from '@shared/types/model/Course';
import type { Nullable } from '@shared/types/utility';
import type { ReactNode } from 'react';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import CourseSideNavBar, { type CourseSideNavBarProps } from './CourseSideNavBar';

export type CourseResizableLayoutProps = {
	course: Pick<ICourse, 'tagTree'>;
	selectedTab: CourseSideNavBarProps['selectedTab'];
	selectedTreeTagId: Nullable<string>;
	defaultLayout: [number, number];
	children: ReactNode;
};

export default function CourseResizableLayout(props: CourseResizableLayoutProps) {
	const { course, selectedTab, selectedTreeTagId, defaultLayout, children } = props;

	const onLayout = (sizes: number[]) => {
		document.cookie = `course-page:resizable-layout=${JSON.stringify(sizes)}`;
	};

	return (
		<PanelGroup direction="horizontal" onLayout={onLayout} className="w-full">
			<Panel order={1} defaultSize={defaultLayout[0]} minSize={20} maxSize={40}>
				<CourseSideNavBar
					selectedTab={selectedTab}
					selectedTreeTagId={selectedTreeTagId}
					tagTree={course.tagTree}
				/>
			</Panel>
			<PanelResizeHandle className="w-0.5 bg-[#dde7ee]" />
			<Panel order={2} defaultSize={defaultLayout[1]}>
				<div className="flex h-[94vh] w-full overflow-y-scroll">{children}</div>
			</Panel>
		</PanelGroup>
	);
}
