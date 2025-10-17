import { Handle, Position, useReactFlow, type NodeProps } from '@xyflow/react';
import {
	memo,
	useRef,
	useState,
	type ChangeEventHandler,
	type KeyboardEventHandler,
	type MouseEventHandler,
} from 'react';
import type { TreeTagReactFlowNode } from './TagTreeEditor';

export default memo(function TagTreeNode(props: NodeProps<TreeTagReactFlowNode>) {
	const { id, data, selected, isConnectable } = props;

	const reactFlow = useReactFlow<TreeTagReactFlowNode>();

	const [isEditing, setIsEditing] = useState(false);

	const editedLabelRef = useRef<string>(data.label);

	function beginEdit() {
		editedLabelRef.current = data.label;
		setIsEditing(true);
		reactFlow.updateNode(id, { draggable: false });
	}

	function confirmEdit() {
		if (editedLabelRef.current) {
			reactFlow.updateNodeData(id, { label: editedLabelRef.current });
			setIsEditing(false);
			reactFlow.updateNode(id, { draggable: true });
		} else {
			discardEdit();
		}
	}

	function discardEdit() {
		editedLabelRef.current = data.label;
		setIsEditing(false);
		reactFlow.updateNode(id, { draggable: true });
	}

	const handleDoubleClick: MouseEventHandler<HTMLDivElement> = (event) => {
		event.stopPropagation();
		beginEdit();
	};

	const handleChange: ChangeEventHandler<HTMLInputElement> = (event) => {
		editedLabelRef.current = event.target.value;
	};

	const handleKeyDown: KeyboardEventHandler<HTMLInputElement> = (event) => {
		if (event.key === 'Enter') {
			confirmEdit();
		} else if (event.key === 'Escape') {
			discardEdit();
		}
	};

	return (
		<>
			<Handle type="target" position={Position.Top} isConnectable={isConnectable} />

			<div
				className={`text-md flex w-fit justify-center rounded-lg ${data.isRoot ? 'bg-gray-200' : 'bg-white'} px-3 py-1.5 ${selected ? 'tag-tree-node-selected' : 'control-shadow'}`}
				onDoubleClick={handleDoubleClick}
			>
				{isEditing ? (
					<input
						type="text"
						autoFocus
						defaultValue={editedLabelRef.current}
						onChange={handleChange}
						onKeyDown={handleKeyDown}
						onBlur={() => confirmEdit()}
						className="flex w-fit border-0 py-1"
					/>
				) : (
					<span>{data.label}</span>
				)}
			</div>

			<Handle type="source" position={Position.Bottom} isConnectable={isConnectable} />
		</>
	);
});
