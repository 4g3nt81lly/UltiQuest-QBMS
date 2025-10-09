import type { ReactSetter } from '@client/types';
import type { Dimension, Frame, Position, Size } from '@shared/types/layout';
import type { IQuestion, IQuestionTreeTagNode } from '@shared/types/model/Question';
import { copyArray } from '@shared/utils/array';
import {
	ReactFlow,
	Background as ReactFlowBackground,
	Controls as ReactFlowControls,
	type Edge as ReactFlowEdge,
	type Node as ReactFlowNode,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { layoutFromMap } from 'entitree-flex';
import { useState } from 'react';
import ClientComponent from './ClientComponent';

// TODO: Add error boundary for TreeTagsGraphView

export const REACT_FLOW_ANIMATION_DURATION = 1000;

export type TreeTagsViewProps = {
	treeTagComponents: ITreeTagComponent[];
	setTreeTagComponents?: ReactSetter<ITreeTagComponent[]>;
};

export default function TreeTagsGraphView(props: TreeTagsViewProps) {
	const { treeTagComponents } = props;

	const { nodes, edges, groupNodes } = getReactFlowGraph(treeTagComponents, {
		groupMargin: 30,
		groupPadding: 30,
	});

	// Group nodes precede regular nodes: https://reactflow.dev/learn/layouting/sub-flows
	const [treeTagNodes, setTreeTagNodes] = useState<ReactFlowNode[]>([...groupNodes, ...nodes]);
	const [treeTagEdges, setTreeTagEdges] = useState<ReactFlowEdge[]>(edges);

	return (
		<ClientComponent>
			<ReactFlow
				key="treeTagsGraphView"
				nodes={treeTagNodes}
				edges={treeTagEdges}
				fitView
				panOnScroll
				minZoom={0.2}
				className="flex size-full"
			>
				<ReactFlowBackground />
				<ReactFlowControls />
			</ReactFlow>
		</ClientComponent>
	);
}

export interface ITreeTagComponent {
	id: string;
	name: string;
	root: IQuestionTreeTagNode;
}

export type ReactFlowGraph = {
	nodes: ReactFlowNode[];
	edges: ReactFlowEdge[];
	groupNodes: ReactFlowNode[];
};

export type ReactFlowGraphOptions = {
	groupMargin: number;
	groupPadding: number;
};

export function getReactFlowGraph(
	treeTagComponents: ITreeTagComponent[],
	options: ReactFlowGraphOptions
): ReactFlowGraph {
	if (treeTagComponents.length === 0) {
		return { nodes: [], edges: [], groupNodes: [] };
	}
	const layouts = getTreeTagLayouts(treeTagComponents);

	// Dimensions of the tree layouts themselves
	const layoutDimensions: Record<string, Dimension> = {};
	let nodeCount = 0;
	const { totalWidth, totalHeight, maxWidth, maxHeight } = Object.entries(layouts).reduce(
		(previous, [componentId, layout]) => {
			const { width, height } = getTreeTagLayoutFrame(layout);
			layoutDimensions[componentId] = { x: width, y: height };

			nodeCount += layout.nodes.length;

			return {
				totalWidth: previous.totalWidth + width,
				maxWidth: Math.max(previous.maxWidth, width),
				totalHeight: previous.totalHeight + height,
				maxHeight: Math.max(previous.maxHeight, height),
			};
		},
		{ totalWidth: 0, maxWidth: -Infinity, totalHeight: 0, maxHeight: -Infinity }
	);
	// Whichever (horizontal/vertical) ratio is closer to 1 is preferred
	const horizontalWeight = Math.abs(totalWidth / maxHeight - 1.0);
	const verticalWeight = Math.abs(maxWidth / totalHeight - 1.0);
	const orientation: keyof Dimension = horizontalWeight <= verticalWeight ? 'x' : 'y';
	const crossAxis: keyof Dimension = orientation === 'x' ? 'y' : 'x';

	// Sort tree tag components by cross axis dimension in descending order
	treeTagComponents.sort(
		(c1, c2) => layoutDimensions[c2.id][crossAxis] - layoutDimensions[c1.id][crossAxis]
	);

	// Allocate fixed-size arrays to avoid array resizing
	const nodes: ReactFlowNode[] = new Array(nodeCount);
	// Theorem. Any tree of n nodes has exactly n - 1 edges.
	const edges: ReactFlowEdge[] = new Array(nodeCount - treeTagComponents.length);
	const groupNodes: ReactFlowNode[] = new Array(treeTagComponents.length);

	const offset: Dimension = { x: 0, y: 0 };
	const offsetIncrement = (options.groupPadding + options.groupMargin) * 2;
	for (
		let index = 0, nodeCursor = 0, edgeCursor = 0, groupNodeCursor = 0;
		index < treeTagComponents.length;
		index++
	) {
		const component = treeTagComponents[index];
		const layout = layouts[component.id];
		const layoutDimension = layoutDimensions[component.id];

		const subgraph = getReactFlowGraphFromLayout(layout, component, options, offset);

		copyArray(subgraph.nodes, nodes, nodeCursor);
		copyArray(subgraph.edges, edges, edgeCursor);
		copyArray(subgraph.groupNodes, groupNodes, groupNodeCursor);
		nodeCursor += subgraph.nodes.length;
		edgeCursor += subgraph.edges.length;
		groupNodeCursor += subgraph.groupNodes.length;

		offset[orientation] += layoutDimension[orientation] + offsetIncrement;
	}

	return { nodes, edges, groupNodes };
}

function getTreeTagLayouts(treeTagComponents: ITreeTagComponent[]) {
	const layouts: Record<string, TreeTagLayout> = {};
	for (const component of treeTagComponents) {
		const flatMap: Record<number, TreeTagFlatNode> = {};
		flattenTagTree(component.root, flatMap, 0);
		// TODO: Make the layout options customizable
		layouts[component.id] = layoutFromMap(0, flatMap, {
			firstDegreeSpacing: 50,
			secondDegreeSpacing: 50,
			sourceTargetSpacing: 50,
		});
	}
	return layouts;
}

function getReactFlowGraphFromLayout(
	layout: TreeTagLayout,
	component: ITreeTagComponent,
	options: ReactFlowGraphOptions,
	offset: Partial<Position> = {}
): ReactFlowGraph {
	const { x: offsetX = 0, y: offsetY = 0 } = offset;
	const { groupPadding } = options;

	const rootNode = getLayoutRootNode(layout);
	const frame = getTreeTagLayoutFrame(layout);
	const groupNode: ReactFlowNode = {
		id: component.id,
		type: 'group',
		data: { label: null },
		position: { x: offsetX, y: offsetY },
		width: frame.width + groupPadding * 2,
		height: frame.height + groupPadding * 2,
	};
	// Root is by default at (0, 0) but the layout may not be symmetric, hence the horizontal
	// offset should be determined by the distance from the root node to the left bound
	const baseOffset: Position = {
		x: rootNode.x - frame.x + groupPadding,
		y: groupPadding,
	};

	const nodes: ReactFlowNode[] = [];
	const edges: ReactFlowEdge[] = [];
	for (const layoutNode of layout.nodes) {
		const sourceId = getReactFlowNodeId(component.id, layoutNode.id, layoutNode.tagNode);
		nodes.push({
			id: sourceId,
			position: {
				// Relative to group node
				x: layoutNode.x + baseOffset.x,
				y: layoutNode.y + baseOffset.y,
			},
			width: layoutNode.width, // Use layout width for consistency
			// height: layoutNode.height,
			data: { label: layoutNode.tagNode.name },
			parentId: component.id,
			expandParent: true,
		});
		for (const childId of layoutNode.children ?? []) {
			const targetTag = layout.map[childId].tagNode;
			const targetId = getReactFlowNodeId(component.id, childId, targetTag);
			edges.push({
				id: `${sourceId} -> ${targetId}`,
				source: sourceId,
				target: targetId,
			});
		}
	}
	return { nodes, edges, groupNodes: [groupNode] };
}

function getLayoutRootNode(layout: TreeTagLayout) {
	return layout.nodes.find((layoutNode) => layoutNode.isRoot)!;
}

export function getReactFlowNodeId(
	componentId: string,
	layoutNodeId: number,
	tagNode: IQuestionTreeTagNode
) {
	return `${componentId}: ${layoutNodeId}. ${tagNode.name}`;
}

type TreeTagLayout = ReturnType<typeof layoutFromMap<TreeTagFlatNode>>;

export type TreeTagFlatNode = {
	id: number;
	children?: number[];
	tagNode: IQuestionTreeTagNode;
} & Size;

export function flattenTagTree(
	treeTag: IQuestionTreeTagNode,
	flatMap: Record<number, TreeTagFlatNode>,
	id: number
) {
	const textBoxSize = getTextBoxSize(treeTag.name);
	if (treeTag.children.length === 0) {
		flatMap[id] = { id, tagNode: treeTag, ...textBoxSize };
		return id;
	}
	const childIds: number[] = [];
	let nextId = id;
	for (const childTag of treeTag.children) {
		childIds.push(++nextId);
		nextId = flattenTagTree(childTag, flatMap, nextId);
	}
	flatMap[id] = { id, tagNode: treeTag, ...textBoxSize, children: childIds };
	return nextId;
}

export function getTreeTagComponents(question: IQuestion): ITreeTagComponent[] {
	return question.treeTags.map((treeTag, index) => ({
		id: `${question.id}[${index}]`,
		name: question.title,
		root: treeTag.root,
	}));
}

export function getTreeTagInfo(treeTagComponents: ITreeTagComponent[]): {
	uniqueTreeTags: Record<string, string>;
	totalNodeCount: number;
} {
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
	return { uniqueTreeTags, totalNodeCount };
}

function getTreeTagLayoutFrame(layout: TreeTagLayout): Frame {
	// The bounding box is by convention anchored to the top-left corner
	const { maxLeft: left, maxRight: right, maxTop: top, maxBottom: bottom } = layout;
	return { x: left, y: top, width: right - left, height: bottom - top };
}

const GLYPH_WIDTH = 12,
	GLYPH_HEIGHT = 20;
const NODE_PADDING_X = 7,
	NODE_PADDING_Y = 4;
const NODE_MAX_WIDTH = 120;

export function getTextBoxSize(text: string): Size {
	let textWidth = text.length * GLYPH_WIDTH;
	let textHeight = GLYPH_HEIGHT;
	if (textWidth > NODE_MAX_WIDTH) {
		// wrap text
		textHeight *= Math.floor(textWidth / NODE_MAX_WIDTH);
		textWidth = NODE_MAX_WIDTH;
	}
	textWidth += NODE_PADDING_X * 2;
	textHeight += NODE_PADDING_Y * 2;
	return { width: textWidth, height: textHeight };
}
