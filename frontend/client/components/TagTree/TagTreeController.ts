import type { Frame, Position, Size } from '@shared/types/layout';
import type { ICourseTagTreeNode } from '@shared/types/model/TreeTag';
import type { Optional } from '@shared/types/utility';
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
	tagNode: ICourseTagTreeNode;
} & Size;

export default class TagTreeController {
	tagTree?: ICourseTagTreeNode;
	reactFlowInstance: ReactFlow;
	initialGraph: ReactFlowGraph;
	adjacencyMap: ReactFlowGraphAdjacencyMap;

	constructor(reactFlow: ReactFlow, tagTree?: ICourseTagTreeNode) {
		this.tagTree = tagTree;
		this.reactFlowInstance = reactFlow;
		this.initialGraph = tagTree
			? TagTreeController.getReactFlowGraph(tagTree)
			: { nodes: new Map(), edges: [] };
		this.adjacencyMap = TagTreeController.getAdjacencyMap(this.initialGraph);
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
			const sourceId = layoutNode.tagNode.node.id;
			const node: TreeTagReactFlowNode = {
				id: sourceId,
				type: 'tagTreeNode',
				position: { x: layoutNode.x, y: layoutNode.y },
				origin: [0.5, 0.5],
				data: {
					label: layoutNode.tagNode.node.name,
					tagNode: layoutNode.tagNode,
					isRoot: !!layoutNode.isRoot,
				},
			};
			nodes.set(sourceId, node);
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
			const tagTreeNode = tagTreeNodeList.pop()!;
			const id = tagTreeNode.node.id;

			const textBoxSize = getTextBoxSize(tagTreeNode.node.name);
			if (tagTreeNode.children.length === 0) {
				flattened[id] = { id, tagNode: tagTreeNode, ...textBoxSize };
				continue;
			}
			flattened[id] = {
				id,
				tagNode: tagTreeNode,
				children: tagTreeNode.children.map((child) => child.node.id),
				...textBoxSize,
			};
			tagTreeNodeList.push(...tagTreeNode.children);
		}
		return flattened;
	}

	get nodes() {
		return this.reactFlowInstance.getNodes();
	}

	get edges() {
		return this.reactFlowInstance.getEdges();
	}

	getReactFlowNode(id: string) {
		return this.reactFlowInstance.getNode(id);
	}

	addNode(position: Position, label: string = 'New Tag') {
		let newNodeId: string;
		do {
			newNodeId = uuid();
		} while (this.reactFlowInstance.getNode(newNodeId));

		this.adjacencyMap.set(newNodeId, { children: new Set() });
		// If no nodes exist, then the new node must be set as root
		const newNodeIsRoot = this.reactFlowInstance.getNodes().length === 0;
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

	removeNode(id: string, designateNewRoot: boolean = true) {
		this.removeNodes([id], designateNewRoot);
	}

	removeNodes(ids: string[], designateNewRoot: boolean = true) {
		if (ids.length === 0) return;

		if (designateNewRoot) {
			// First pass: check if the root node is being removed and
			//		construct non-root node ids for later checks
			const nonRootNodeIds = new Set<string>();
			let rootNodeId: Optional<string>;
			const bfsNodeIdQueue = new Array<string>(ids.length);
			let bfsQueueBack = 0;
			for (const id of ids) {
				const targetNode = this.reactFlowInstance.getNode(id)!;
				if (targetNode.data.isRoot) {
					// Root node marked for removal, add its children to BFS worklist
					rootNodeId = id;
					const childIds = this.adjacencyMap.get(id)!.children;
					copyArray(childIds, bfsNodeIdQueue);
					bfsQueueBack += childIds.size;
				} else {
					nonRootNodeIds.add(id);
				}
			}
			let bfsQueueFront = 0;
			// If the first element in BFS worklist is truthy, perform BFS to find new root
			designateNewRoot: if (rootNodeId) {
				while (bfsQueueFront < bfsQueueBack) {
					// Dequeue from BFS queue
					const nodeId = bfsNodeIdQueue[bfsQueueFront++];
					const { children } = this.adjacencyMap.get(nodeId)!;
					if (!nonRootNodeIds.has(nodeId)) {
						// A new root is found, promote to root before actual removal
						this.reactFlowInstance.updateNodeData(nodeId, { isRoot: true });
						break designateNewRoot;
					}
					// Enqueue all children IDs
					copyArray(children, bfsNodeIdQueue, bfsQueueBack);
					bfsQueueBack += children.size;
				}
				// No candidate node found in the connected component, try other nodes
				for (const nodeId of this.adjacencyMap.keys()) {
					if (nodeId !== rootNodeId && !nonRootNodeIds.has(nodeId)) {
						this.reactFlowInstance.updateNodeData(nodeId, { isRoot: true });
						break designateNewRoot;
					}
				}
				// No node exists in the graph, giving up...
			}
		}

		for (const id of ids) {
			// Update adjacency map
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
