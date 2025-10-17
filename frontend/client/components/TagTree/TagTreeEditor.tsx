import type { ReactSetter } from '@client/types';
import type { ICourseTagTreeNode } from '@shared/types/model/TreeTag';
import {
	ReactFlow,
	Background as ReactFlowBackground,
	Controls as ReactFlowControls,
	useEdgesState,
	useNodesState,
	useReactFlow,
	type OnConnect,
	type OnEdgesChange,
	type OnNodesChange,
	type Edge as ReactFlowEdge,
	type Node as ReactFlowNode,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useRef, type MouseEventHandler } from 'react';
import ClientComponent from '../ClientComponent';
import TagTreeController from './TagTreeController';
import { TagTreeControllerContext } from './TagTreeControllerContext';
import TagTreeNode from './TagTreeNode';

// TODO: Add error boundary for TagTreeEditor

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

export default function TagTreeEditor(props: TreeTagsViewProps) {
	const { tagTree } = props;

	const reactFlow = useReactFlow<TreeTagReactFlowNode, ReactFlowEdge>();
	const tagTreeControllerRef = useRef(new TagTreeController(reactFlow, tagTree));

	const [treeTagNodes, setTreeTagNodes, updateReactFlowNodes] = useNodesState<TreeTagReactFlowNode>(
		Array.from(tagTreeControllerRef.current.initialGraph.nodes.values())
	);
	const [treeTagEdges, setTreeTagEdges, updateReactFlowEdges] = useEdgesState(
		tagTreeControllerRef.current.initialGraph.edges
	);

	const selectedNodesRef = useRef<TreeTagReactFlowNode[]>([]);
	const selectedEdgesRef = useRef<ReactFlowEdge[]>([]);

	const handleNodesChange: OnNodesChange<TreeTagReactFlowNode> = (changes) => {
		const nodesForRemoval: string[] = [];
		for (const change of changes) {
			if (change.type === 'remove') {
				nodesForRemoval.push(change.id);
			}
		}
		tagTreeControllerRef.current.removeNodes(nodesForRemoval);

		// Update React Flow states
		updateReactFlowNodes(changes);
	};

	const handleEdgesChange: OnEdgesChange<ReactFlowEdge> = (changes) => {
		// This is also triggered when nodes are being deleted
		const edgesForRemoval: string[] = [];
		for (const change of changes) {
			if (change.type === 'remove') {
				edgesForRemoval.push(change.id);
			}
		}
		if (selectedNodesRef.current.length === 0) {
			// Update adjacency only if no other nodes are selected
			// i.e. triggered by direct user action
			tagTreeControllerRef.current.removeEdges(edgesForRemoval);
		}

		// Update React Flow states
		updateReactFlowEdges(changes);
	};

	const handleDoubleClickCanvas: MouseEventHandler<HTMLDivElement> = (event) => {
		const canvasPosition = reactFlow.screenToFlowPosition({ x: event.clientX, y: event.clientY });
		// Add a new node at the canvas position
		tagTreeControllerRef.current.addNode(canvasPosition);
	};

	const handleConnect: OnConnect = (connection) => {
		tagTreeControllerRef.current.addEdge(connection.source, connection.target);
	};

	return (
		<ClientComponent>
			<TagTreeControllerContext.Provider value={{ controller: tagTreeControllerRef.current }}>
				<ReactFlow
					key="treeTagsGraphView"
					nodeTypes={{ tagTreeNode: TagTreeNode }}
					nodes={treeTagNodes}
					edges={treeTagEdges}
					onNodesChange={handleNodesChange}
					onEdgesChange={handleEdgesChange}
					onSelectionChange={({ nodes: selectedNodes, edges: selectedEdges }) => {
						selectedNodesRef.current = selectedNodes;
						selectedEdgesRef.current = selectedEdges;
					}}
					onDoubleClick={handleDoubleClickCanvas}
					onConnect={handleConnect}
					zoomOnDoubleClick={false}
					multiSelectionKeyCode={['Meta', 'Shift']}
					fitView
					panOnDrag={false}
					panOnScroll
					minZoom={0.2}
					className="flex size-full"
				>
					<ReactFlowBackground />
					<ReactFlowControls />
				</ReactFlow>
			</TagTreeControllerContext.Provider>
		</ClientComponent>
	);
}
