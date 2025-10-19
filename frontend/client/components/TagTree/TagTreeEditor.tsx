import type { ReactSetter } from '@client/types';
import { Button } from '@mui/joy';
import type {
	ICourseTagTreeNode,
	ITreeTagNode,
	TagTreeEditPayload,
} from '@shared/types/model/TreeTag';
import type { Nullable } from '@shared/types/utility';
import {
	ReactFlow,
	Background as ReactFlowBackground,
	Controls as ReactFlowControls,
	Panel as ReactFlowPanel,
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
import { useRef, useState, type MouseEventHandler } from 'react';
import ClientComponent from '../ClientComponent';
import TagTreeController from './TagTreeController';
import { TagTreeControllerContext } from './TagTreeControllerContext';
import TagTreeNode from './TagTreeNode';

// TODO: Add error boundary for TagTreeEditor

export const REACT_FLOW_ANIMATION_DURATION = 1000;

export type TreeTagReactFlowNode = ReactFlowNode<{
	label: string;
	tagNode?: ITreeTagNode;
	isRoot: boolean;
	[key: string]: any;
}>;

export type TagTreeEditorProps = {
	tagTree?: ICourseTagTreeNode;
	setTagTree?: ReactSetter<ICourseTagTreeNode>;
	saveTagTree?: (
		payload: Nullable<TagTreeEditPayload>,
		updateUserNodeIds: (newTagTreeNodes: Record<string, ITreeTagNode>, error?: string) => void
	) => void;
};

export default function TagTreeEditor(props: TagTreeEditorProps) {
	const { tagTree, saveTagTree } = props;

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

	const [isSaving, setIsSaving] = useState(false);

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

	const handleSave: MouseEventHandler<HTMLButtonElement> = (event) => {
		if (isSaving) return;
		setIsSaving(true);
		const tagTreePayload = tagTreeControllerRef.current.getTagTreeEditPayload();
		saveTagTree?.(tagTreePayload, (newTreeTagNodes, error) => {
			if (error) {
				return alert(`An error occurred: ${error}`);
			}
			tagTreeControllerRef.current.updateUserNodeIds(newTreeTagNodes);
			setIsSaving(false);
			alert('Tag tree saved!');
		});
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
					<ReactFlowPanel position="top-left">
						<Button disabled={isSaving} onClick={handleSave}>
							{isSaving ? 'Saving...' : 'Save'}
						</Button>
					</ReactFlowPanel>
					<ReactFlowBackground />
					<ReactFlowControls />
				</ReactFlow>
			</TagTreeControllerContext.Provider>
		</ClientComponent>
	);
}
