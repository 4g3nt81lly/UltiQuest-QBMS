import type { ReactSetter } from '@client/types';
import type { Frame, Size } from '@shared/types/layout';
import type { ICourseTagTreeNode } from '@shared/types/model/TreeTag';
import {
	ReactFlow,
	Background as ReactFlowBackground,
	Controls as ReactFlowControls,
	useEdgesState,
	useNodesState,
	useReactFlow,
	type OnNodesChange,
	type Edge as ReactFlowEdge,
	type Node as ReactFlowNode,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { layoutFromMap } from 'entitree-flex';
import { useRef } from 'react';
import ClientComponent from './ClientComponent';

// TODO: Add error boundary for TreeTagsGraphView

export const REACT_FLOW_ANIMATION_DURATION = 1000;

export type TreeTagReactFlowNode = ReactFlowNode<{
	label: string;
	tagNode?: ICourseTagTreeNode;
	isRoot: boolean;
	[key: string]: any;
}>;

export type TreeTagsViewProps = {
	tagTree?: ICourseTagTreeNode;
	setTagTree?: ReactSetter<ICourseTagTreeNode>;
};

export default function TreeTagsGraphView(props: TreeTagsViewProps) {
	const { tagTree } = props;

	const { nodes, edges } = tagTree ? getReactFlowGraph(tagTree) : { nodes: [], edges: [] };
	const [treeTagNodes, setTreeTagNodes, onTreeTagNodesChange] =
		useNodesState<TreeTagReactFlowNode>(nodes);
	const [treeTagEdges, setTreeTagEdges, onTreeTagEdgesChange] = useEdgesState(edges);

	const reactFlow = useReactFlow<TreeTagReactFlowNode, ReactFlowEdge>();

	const selectedNodesRef = useRef<TreeTagReactFlowNode[]>([]);
	const selectedEdgesRef = useRef<ReactFlowEdge[]>([]);

	const handleNodesChange: OnNodesChange<TreeTagReactFlowNode> = (changes) => {
		onTreeTagNodesChange(changes);
		// TODO: Custom interaction handling
	};

	return (
		<ClientComponent>
			<ReactFlow
				key="treeTagsGraphView"
				nodes={treeTagNodes}
				edges={treeTagEdges}
				onNodesChange={handleNodesChange}
				onEdgesChange={onTreeTagEdgesChange}
				onSelectionChange={({ nodes: selectedNodes, edges: selectedEdges }) => {
					selectedNodesRef.current = selectedNodes;
					selectedEdgesRef.current = selectedEdges;
				}}
				multiSelectionKeyCode={['Meta', 'Shift']}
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

export type ReactFlowGraph = {
	nodes: TreeTagReactFlowNode[];
	edges: ReactFlowEdge[];
};

export type ReactFlowGraphOptions = {};

export function getReactFlowGraph(
	tagTree: ICourseTagTreeNode,
	options: ReactFlowGraphOptions = {}
): ReactFlowGraph {
	const layout = getTreeTagLayout(tagTree);
	return getReactFlowGraphFromLayout(layout, options);
}

function getTreeTagLayout(tagTree: ICourseTagTreeNode): TreeTagLayout {
	const flatMap: Record<number, TreeTagFlatNode> = {};
	flattenTagTree(tagTree, flatMap, 0);
	// TODO: Make the layout options customizable
	return layoutFromMap(0, flatMap, {
		firstDegreeSpacing: 50,
		secondDegreeSpacing: 50,
		sourceTargetSpacing: 50,
	});
}

function getReactFlowGraphFromLayout(
	layout: TreeTagLayout,
	options: ReactFlowGraphOptions
): ReactFlowGraph {
	const nodes: TreeTagReactFlowNode[] = [];
	const edges: ReactFlowEdge[] = [];
	for (const layoutNode of layout.nodes) {
		const sourceId = layoutNode.tagNode.node.id;
		nodes.push({
			id: sourceId,
			position: { x: layoutNode.x, y: layoutNode.y },
			width: layoutNode.width, // Use layout width for consistency
			// height: layoutNode.height,
			data: {
				label: layoutNode.tagNode.node.name,
				tagNode: layoutNode.tagNode,
				isRoot: !!layoutNode.isRoot,
			},
			style: {
				padding: '0.3rem 0.5rem',
				borderRadius: '0.5rem',
			},
		});
		for (const childId of layoutNode.children ?? []) {
			const targetTag: ICourseTagTreeNode = layout.map[childId].tagNode;
			const targetId = targetTag.node.id;
			edges.push({
				id: `${sourceId} -> ${targetId}`,
				source: sourceId,
				target: targetId,
				type: 'straight',
				markerEnd: {
					type: 'arrowclosed',
				},
			});
		}
	}
	return { nodes, edges };
}

function getLayoutRootNode(layout: TreeTagLayout) {
	return layout.nodes.find((layoutNode) => layoutNode.isRoot)!;
}

type TreeTagLayout = ReturnType<typeof layoutFromMap<TreeTagFlatNode>>;

export type TreeTagFlatNode = {
	id: number;
	children?: number[];
	tagNode: ICourseTagTreeNode;
} & Size;

// TODO: Make this iterative
export function flattenTagTree(
	tagTreeNode: ICourseTagTreeNode,
	flatMap: Record<number, TreeTagFlatNode>,
	id: number
) {
	const textBoxSize = getTextBoxSize(tagTreeNode.node.name);
	if (tagTreeNode.children.length === 0) {
		flatMap[id] = { id, tagNode: tagTreeNode, ...textBoxSize };
		return id;
	}
	const childIds: number[] = [];
	let nextId = id;
	for (const childTag of tagTreeNode.children) {
		childIds.push(++nextId);
		nextId = flattenTagTree(childTag, flatMap, nextId);
	}
	flatMap[id] = { id, tagNode: tagTreeNode, ...textBoxSize, children: childIds };
	return nextId;
}

export function getFlatTagTree(tagTree: ICourseTagTreeNode) {
	const tagTreeNodes: ICourseTagTreeNode[] = [];
	const nodeList = [tagTree];
	while (nodeList.length > 0) {
		const node = nodeList.pop()!;
		tagTreeNodes.push(node);
		nodeList.push(...node.children);
	}
	return tagTreeNodes;
}

function getTreeTagLayoutFrame(layout: TreeTagLayout): Frame {
	// The bounding box is by convention anchored to the top-left corner
	const { maxLeft: left, maxRight: right, maxTop: top, maxBottom: bottom } = layout;
	return { x: left, y: top, width: right - left, height: bottom - top };
}

const GLYPH_WIDTH = 20,
	GLYPH_HEIGHT = 22;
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
