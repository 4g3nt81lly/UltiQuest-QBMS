import { Handle, Position, type NodeProps } from '@xyflow/react';
import {
	memo,
	useRef,
	useState,
	type ChangeEventHandler,
	type KeyboardEventHandler,
	type MouseEventHandler,
} from 'react';
import type { TreeTagReactFlowNode } from './TagTreeEditor';
import { useTagTreeController } from './TagTreeUtility';

export default memo(function TagTreeNode(props: NodeProps<TreeTagReactFlowNode>) {
	const { id, data, selected, isConnectable } = props;

	const { controller: tagTreeController } = useTagTreeController();

	const [isEditing, setIsEditing] = useState(false);

	const newTagNameRef = useRef<string>(data.label);

	function beginEdit() {
		newTagNameRef.current = data.label;
		setIsEditing(true);
		tagTreeController.beginEditNode(id);
	}

	function confirmEdit() {
		const newTagName = newTagNameRef.current;
		const confirmed = tagTreeController.endEditNode(id, newTagName);
		if (!confirmed) {
			// Discard edit and reset
			newTagNameRef.current = data.label;
		}
		setIsEditing(false);
	}

	function discardEdit() {
		newTagNameRef.current = data.label;
		setIsEditing(false);
		tagTreeController.endEditNode(id);
	}

	const handleDoubleClick: MouseEventHandler<HTMLDivElement> = (event) => {
		event.stopPropagation();
		beginEdit();
	};

	const handleChange: ChangeEventHandler<HTMLInputElement> = (event) => {
		newTagNameRef.current = event.target.value;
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
						defaultValue={newTagNameRef.current}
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
