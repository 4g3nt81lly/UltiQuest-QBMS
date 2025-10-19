import type { Frame, Position, Size } from '@shared/types/layout';
import type {
	EditTreeTagNodePayload,
	ICourseTagTreeNode,
	ITreeTagNode,
	TagTreeEditPayload,
} from '@shared/types/model/TreeTag';
import type { Nullable, Optional } from '@shared/types/utility';
import { copyArray } from '@shared/utils/array';
import type { Edge as ReactFlowEdge, ReactFlowInstance } from '@xyflow/react';
import { layoutFromMap } from 'entitree-flex';
import { v4 as uuid } from 'uuid';
import type { TreeTagReactFlowNode } from './TagTreeEditor';
import { getTextBoxSize } from './TagTreeUtility';

export type ReactFlow = ReactFlowInstance<TreeTagReactFlowNode, ReactFlowEdge>;

export type ReactFlowGraph = {
	nodes: Map<TreeTagReactFlowNode['id'], TreeTagReactFlowNode>;
	edges: ReactFlowEdge[];
};

export type ReactFlowGraphAdjacencyMap = Map<
	TreeTagReactFlowNode['id'],
	{
		parent?: TreeTagReactFlowNode['id'];
		children: Set<TreeTagReactFlowNode['id']>;
	}
>;

type TreeTagLayout = ReturnType<typeof layoutFromMap<TreeTagFlatNode>>;

type TreeTagFlatNode = {
	id: string;
	children?: string[];
	tagNode: ITreeTagNode;
} & Size;

export default class TagTreeController {
	tagTree?: ICourseTagTreeNode;
	reactFlowInstance: ReactFlow;
	initialGraph: ReactFlowGraph;
	adjacencyMap: ReactFlowGraphAdjacencyMap;
	rootNodeId: Nullable<string>;

	constructor(reactFlow: ReactFlow, tagTree?: ICourseTagTreeNode) {
		this.tagTree = tagTree;
		this.reactFlowInstance = reactFlow;
		this.initialGraph = tagTree
			? TagTreeController.getReactFlowGraph(tagTree)
			: { nodes: new Map(), edges: [] };
		this.adjacencyMap = TagTreeController.getAdjacencyMap(this.initialGraph);
		this.rootNodeId = tagTree?.node.id ?? null;
	}

	static getReactFlowGraph(tagTree: ICourseTagTreeNode) {
		const flatTagTree = this.flattenTagTree(tagTree);
		// TODO: Make the layout options customizable
		const layout = layoutFromMap(tagTree.node.id, flatTagTree, {
			firstDegreeSpacing: 50,
			secondDegreeSpacing: 50,
			sourceTargetSpacing: 50,
		});
		const nodes = new Map<string, TreeTagReactFlowNode>();
		const edges: ReactFlowEdge[] = [];
		for (const layoutNode of layout.nodes) {
			const sourceId = layoutNode.tagNode.id;
			const node: TreeTagReactFlowNode = {
				id: sourceId,
				type: 'tagTreeNode',
				position: { x: layoutNode.x, y: layoutNode.y },
				origin: [0.5, 0.5],
				data: {
					label: layoutNode.tagNode.name,
					tagNode: layoutNode.tagNode,
					isRoot: !!layoutNode.isRoot,
				},
			};
			nodes.set(sourceId, node);
			for (const childId of layoutNode.children ?? []) {
				const targetTag: ITreeTagNode = layout.map[childId].tagNode;
				const targetId = targetTag.id;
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

	static getAdjacencyMap(reactFlowGraph: ReactFlowGraph) {
		const adjacencyMap: ReactFlowGraphAdjacencyMap = new Map();
		for (const edge of reactFlowGraph.edges) {
			const sourceNode = reactFlowGraph.nodes.get(edge.source)!;
			const targetNode = reactFlowGraph.nodes.get(edge.target)!;
			// Update source's children
			let sourceAdjacency = adjacencyMap.get(sourceNode.id);
			if (sourceAdjacency) {
				sourceAdjacency.children.add(targetNode.id);
			} else {
				sourceAdjacency = { children: new Set([targetNode.id]) };
				adjacencyMap.set(sourceNode.id, sourceAdjacency);
			}
			// Update target's parent
			let targetAdjacency = adjacencyMap.get(targetNode.id);
			if (targetAdjacency) {
				targetAdjacency.parent = sourceNode.id;
			} else {
				targetAdjacency = { parent: sourceNode.id, children: new Set() };
				adjacencyMap.set(targetNode.id, targetAdjacency);
			}
		}
		// Add isolated nodes to adjacency map
		for (const node of reactFlowGraph.nodes.values()) {
			if (!adjacencyMap.has(node.id)) {
				adjacencyMap.set(node.id, { children: new Set() });
			}
		}
		return adjacencyMap;
	}

	static flattenTagTree(tagTree: ICourseTagTreeNode) {
		const flattened: Record<string, TreeTagFlatNode> = {};
		if (!tagTree) {
			return flattened;
		}
		const tagTreeNodeList = [tagTree];
		while (tagTreeNodeList.length > 0) {
			const { node: tagNode, children } = tagTreeNodeList.pop()!;
			const id = tagNode.id;

			const textBoxSize = getTextBoxSize(tagNode.name);
			if (children.length === 0) {
				flattened[id] = { id, tagNode, ...textBoxSize };
				continue;
			}
			flattened[id] = {
				id,
				tagNode,
				children: children.map((child) => child.node.id),
				...textBoxSize,
			};
			tagTreeNodeList.push(...children);
		}
		return flattened;
	}

	get nodes() {
		return this.reactFlowInstance.getNodes();
	}

	get edges() {
		return this.reactFlowInstance.getEdges();
	}

	get tagNames() {
		const names = new Set<string>();
		for (const node of this.reactFlowInstance.getNodes()) {
			names.add(node.data.label);
		}
		return names;
	}

	getTagTreeEditPayload() {
		if (!this.rootNodeId) {
			return null;
		}
		const sentinel: TagTreeEditPayload = {
			name: '',
			children: [],
		};
		const reactFlowNodeIdList = [this.rootNodeId];
		const payloadNodeList: TagTreeEditPayload[] = [sentinel];
		while (reactFlowNodeIdList.length > 0) {
			const reactFlowNodeId = reactFlowNodeIdList.pop()!;
			const parentPayloadNode = payloadNodeList.pop()!;

			const reactFlowNode = this.reactFlowInstance.getNode(reactFlowNodeId)!;
			const payloadNode: TagTreeEditPayload = {
				name: reactFlowNode.data.label,
				children: [],
			};
			if (reactFlowNode.data.tagNode) {
				(<EditTreeTagNodePayload>payloadNode).id = reactFlowNodeId;
			}
			parentPayloadNode.children.push(payloadNode);

			const childReactFlowNodeIds =
				this.adjacencyMap.get(reactFlowNodeId)!.children;
			for (const childReactFlowNodeId of childReactFlowNodeIds) {
				reactFlowNodeIdList.push(childReactFlowNodeId);
				payloadNodeList.push(payloadNode);
			}
		}
		return sentinel.children[0];
	}

	getReactFlowNode(id: string) {
		return this.reactFlowInstance.getNode(id);
	}

	validateTagName(name: string) {
		const trimmed = name.trim();
		if (trimmed === '') {
			return false;
		}
		const existingNames = this.tagNames;
		return !existingNames.has(trimmed);
	}

	addNode(position: Position, label: string = 'New Tag') {
		let newNodeId: string;
		do {
			newNodeId = uuid();
		} while (this.reactFlowInstance.getNode(newNodeId));

		this.adjacencyMap.set(newNodeId, { children: new Set() });

		const existingNames = this.tagNames;
		let counter = 1;
		while (existingNames.has((label = label.trim()))) {
			label = `${label} ${counter++}`;
		}

		// If no nodes exist, then the new node must be set as root
		const newNodeIsRoot = this.reactFlowInstance.getNodes().length === 0;
		if (newNodeIsRoot) {
			this.rootNodeId = newNodeId;
		}
		const newNode: TreeTagReactFlowNode = {
			id: newNodeId,
			type: 'tagTreeNode',
			position: position,
			origin: [0.5, 0.5],
			data: {
				label,
				isRoot: newNodeIsRoot,
			},
		};
		this.reactFlowInstance.addNodes([newNode]);
		return newNode;
	}

	addEdge(sourceId: string, targetId: string) {
		if (sourceId === targetId) {
			// A loop is not allowed
			return null;
		}
		const newEdgeId = `${sourceId} -> ${targetId}`;
		if (this.reactFlowInstance.getEdge(newEdgeId)) {
			// An edge from source to target already exists
			return null;
		}
		const targetAdjacency = this.adjacencyMap.get(targetId)!;
		if (targetAdjacency.parent) {
			// The target node already has a parent
			// TODO: If source and target are in the same connected component, reassign parent
			return null;
		}
		// Detect cycle by traversing up the tree from source
		const sourceAdjacency = this.adjacencyMap.get(sourceId)!;
		let parentId = sourceAdjacency.parent;
		while (parentId) {
			if (parentId === targetId) {
				// Target is reached, the new edge creates a cycle
				return null;
			}
			parentId = this.adjacencyMap.get(parentId)!.parent;
		}
		// Add a directed edge from source to target
		// Update adjacencies first
		sourceAdjacency.children.add(targetId);
		targetAdjacency.parent = sourceId;

		const newEdge: ReactFlowEdge = {
			id: newEdgeId,
			source: sourceId,
			target: targetId,
			type: 'straight',
			markerEnd: {
				type: 'arrowclosed',
			},
		};
		this.reactFlowInstance.addEdges([newEdge]);

		// Check if target is the root node
		const targetNode = this.reactFlowInstance.getNode(targetId)!;
		if (targetNode.data.isRoot) {
			// Update root to be the root of the tree to which source belongs
			let newRootId: Optional<string> = sourceId;
			parentId = sourceId;
			while ((parentId = this.adjacencyMap.get(parentId)!.parent)) {
				newRootId = parentId;
			}
			this.rootNodeId = newRootId;
			this.reactFlowInstance.updateNodeData(targetId, { isRoot: false });
			this.reactFlowInstance.updateNodeData(newRootId, { isRoot: true });
		}

		return newEdge;
	}

	beginEditNode(id: string) {
		this.reactFlowInstance.updateNode(id, {
			draggable: false,
			connectable: false,
		});
	}

	endEditNode(id: string, newName?: string) {
		const confirm =
			typeof newName === 'string' && this.validateTagName(newName);
		this.reactFlowInstance.updateNode(id, (node) => {
			const update: Partial<TreeTagReactFlowNode> = {
				draggable: true,
				connectable: true,
			};
			if (confirm) {
				update.data = { ...node.data, label: newName };
			}
			return update;
		});
		return confirm;
	}

	removeNode(id: string, designateNewGlobalRoot: boolean = true) {
		this.removeNodes([id], designateNewGlobalRoot);
	}

	removeNodes(ids: string[], designateNewGlobalRoot: boolean = true) {
		if (ids.length === 0) return;

		let shouldFindNewGlobalRoot = false;
		// Candidate nodes reachable from the global root
		const bfsCandidatesQueue = new Array<string>(ids.length);
		let bfsQueueBack = 0;
		buildCandidateList: if (designateNewGlobalRoot) {
			// First pass: check if the (global) root node is being removed
			let rootNodeId: Optional<string>;
			for (const id of ids) {
				const targetNode = this.reactFlowInstance.getNode(id)!;
				if (!targetNode.data.isRoot) continue;
				// Root node marked for removal, add its children to BFS worklist
				rootNodeId = id;
				const childIds = this.adjacencyMap.get(id)!.children;
				copyArray(childIds, bfsCandidatesQueue);
				bfsQueueBack += childIds.size;
			}
			if (!rootNodeId) {
				break buildCandidateList;
			}
			shouldFindNewGlobalRoot = true;
			// Build candidate ID list in BFS order
			let bfsQueueFront = 0;
			while (bfsQueueFront < bfsQueueBack) {
				// Dequeue from BFS queue
				const nodeId = bfsCandidatesQueue[bfsQueueFront++];
				const { children } = this.adjacencyMap.get(nodeId)!;
				// Enqueue all children IDs
				copyArray(children, bfsCandidatesQueue, bfsQueueBack);
				bfsQueueBack += children.size;
			}
		}

		// Update adjacency map
		for (const id of ids) {
			const adjacency = this.adjacencyMap.get(id);
			if (!adjacency) continue;

			// Update parent's adjacency, if any
			if (adjacency.parent) {
				const parentAdjacency = this.adjacencyMap.get(adjacency.parent)!;
				parentAdjacency.children.delete(id);
			}
			// Update children's adjacencies, if any
			for (const childNodeId of adjacency.children) {
				const childAdjacency = this.adjacencyMap.get(childNodeId)!;
				delete childAdjacency.parent;
			}
			// Remove the node's adjacency
			this.adjacencyMap.delete(id);
		}

		if (!designateNewGlobalRoot || !shouldFindNewGlobalRoot) return;

		let newGlobalRootId: Nullable<string> = null;
		findNewRoot: {
			// Find new global root in BFS candidate list first
			for (let index = 0; index < bfsQueueBack; index++) {
				const nodeId = bfsCandidatesQueue[index];
				const adjacency = this.adjacencyMap.get(nodeId);
				// Skip if the node was removed or has a parent
				if (!adjacency || adjacency.parent) continue;
				newGlobalRootId = nodeId;
				break findNewRoot;
			}
			// All nodes in the tree to which the old global root belonged were removed
			// Trying other nodes without parent
			for (const nodeId of this.adjacencyMap.keys()) {
				if (this.adjacencyMap.get(nodeId)!.parent) continue;
				newGlobalRootId = nodeId;
				break findNewRoot;
			}
			// Empty graph, giving up...
		}
		this.rootNodeId = newGlobalRootId;
		if (newGlobalRootId) {
			this.reactFlowInstance.updateNodeData(newGlobalRootId, { isRoot: true });
		}
	}

	removeEdge(id: string) {
		this.removeEdges([id]);
	}

	removeEdges(ids: Iterable<string>) {
		for (const id of ids) {
			const edge = this.reactFlowInstance.getEdge(id)!;
			const sourceId = edge.source;
			const targetId = edge.target;

			// Update source's adjacency, if any
			const sourceAdjacency = this.adjacencyMap.get(sourceId);
			if (!sourceAdjacency) continue;
			// Remove target node from source's children collection
			sourceAdjacency.children.delete(targetId);

			// Update target's adjacency, if any
			const targetAdjacency = this.adjacencyMap.get(targetId);
			if (!targetAdjacency) continue;
			// Remove source node as source's parent, if applicable
			delete targetAdjacency.parent;
		}
	}

	updateUserNodeIds(newTreeTagNodes: Record<string, ITreeTagNode>) {
		const nodes = this.reactFlowInstance.getNodes();
		for (const node of nodes) {
			const newTreeTagNode = newTreeTagNodes[node.data.label];
			if (!node.data.tagNode && newTreeTagNode) {
				node.data.tagNode = newTreeTagNode;
				console.log(
					'set new node data:',
					this.reactFlowInstance.getNode(node.id)?.data.tagNode
				);
			}
		}
	}
}

function getTreeTagLayoutFrame(layout: TreeTagLayout): Frame {
	// The bounding box is by convention anchored to the top-left corner
	const {
		maxLeft: left,
		maxRight: right,
		maxTop: top,
		maxBottom: bottom,
	} = layout;
	return { x: left, y: top, width: right - left, height: bottom - top };
}
