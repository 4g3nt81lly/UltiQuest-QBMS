import {
	insertTreeTag,
	updateTreeTag,
	type CoursePagesDispatch,
} from '@client/stores/course/course.actions';
import { InfoOutlined } from '@mui/icons-material';
import {
	Button,
	FormControl,
	FormHelperText,
	FormLabel,
	Input,
	Modal,
	ModalClose,
	Typography,
} from '@mui/joy';
import type { ICourseTagTreeNode } from '@shared/types/model/TreeTag';
import type { Nullable } from '@shared/types/utility';
import { useRef, useState, type ChangeEventHandler, type MouseEventHandler } from 'react';
import { useDispatch } from 'react-redux';

export type TreeTagEditorModalProps = {
	treeTagEditStates:
		| {
				tagTreeNode: ICourseTagTreeNode;
				insert: boolean;
		  }
		| {
				tagTreeNode: null;
				insert: true;
		  };
	dismiss: () => void;
};

export default function TreeTagEditorModal(props: TreeTagEditorModalProps) {
	const {
		treeTagEditStates: { tagTreeNode, insert },
		dismiss,
	} = props;

	const dispatch = useDispatch<CoursePagesDispatch>();

	const [isSubmitting, setIsSubmitting] = useState(false);
	const [errorInfo, setErrorInfo] = useState<Nullable<string>>(null);

	const editedName = useRef(insert ? '' : tagTreeNode.node.name);
	const editedDescription = useRef(insert ? '' : tagTreeNode.node.description);

	const handleSave: MouseEventHandler<HTMLButtonElement> = async (_event) => {
		if (isSubmitting) return;
		setIsSubmitting(true);
		const name = editedName.current;
		const description = editedDescription.current;
		try {
			if (insert) {
				await dispatch(insertTreeTag({ name, description, parent: tagTreeNode?.node.id }));
			} else {
				await dispatch(updateTreeTag({ id: tagTreeNode.node.id, name, description }));
			}
			dismiss();
		} catch (error) {
			setErrorInfo((error as Error).message);
		}
		setIsSubmitting(false);
	};

	const handleClose = (_event: {}, reason: string) => {
		if (reason !== 'closeClick') return;
		dismiss();
	};

	const handleNameInputChange: ChangeEventHandler<HTMLInputElement> = (event) => {
		editedName.current = event.target.value;
		if (errorInfo) {
			setErrorInfo(null);
		}
	};

	const handleDescriptionInputChange: ChangeEventHandler<HTMLInputElement> = (event) => {
		editedDescription.current = event.target.value;
		if (errorInfo) {
			setErrorInfo(null);
		}
	};

	return (
		<Modal className="flex items-center justify-center" open onClose={handleClose}>
			<div className="relative flex h-fit w-[500px] flex-col rounded-2xl bg-white px-7 pt-5 pb-7">
				<ModalClose variant="plain" className="mt-2 mr-2" />
				<div className="flex flex-col gap-1">
					<Typography level="h3">{tagTreeNode ? 'Edit' : 'New'} Tree Tag</Typography>
					<FormControl error={!!errorInfo}>
						<FormLabel>Name</FormLabel>
						<Input
							placeholder="Tag Name"
							name="name"
							defaultValue={editedName.current}
							onChange={handleNameInputChange}
							autoFocus
						/>
					</FormControl>
					<FormControl error={!!errorInfo}>
						<FormLabel>Description</FormLabel>
						<Input
							placeholder="Description"
							name="description"
							defaultValue={editedDescription.current}
							onChange={handleDescriptionInputChange}
						/>
						{errorInfo && (
							<FormHelperText>
								<InfoOutlined />
								{errorInfo}
							</FormHelperText>
						)}
					</FormControl>

					<div className="flex justify-between">
						<Button type="button" variant="soft" color="neutral" onClick={dismiss} className="mt-4">
							Cancel
						</Button>

						<Button
							type="button"
							variant="solid"
							color="primary"
							onClick={handleSave}
							disabled={isSubmitting}
							className="mt-4"
						>
							{/* TODO: Spinner for saving */}
							{isSubmitting
								? tagTreeNode
									? 'Saving...'
									: 'Creating...'
								: tagTreeNode
									? 'Save'
									: 'Create'}
						</Button>
					</div>
				</div>
			</div>
		</Modal>
	);
}
