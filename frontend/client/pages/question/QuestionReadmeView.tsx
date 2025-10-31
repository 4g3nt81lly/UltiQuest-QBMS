import ConfirmModal from '@client/components/ConfirmModal';
import MarkdownView from '@client/components/MarkdownView';
import { editQuestion } from '@client/stores/question/question.slice';
import type { QuestionPageDispatch } from '@client/stores/question/store';
import EditIcon from '@mui/icons-material/Edit';
import { Button, IconButton } from '@mui/joy';
import type { IQuestion } from '@shared/types/model/Question';
import { useRef, useState } from 'react';
import { useDispatch } from 'react-redux';

export type QuestionReadmeViewProps = {
	question: IQuestion;
};

export default function QuestionReadmeView({ question }: QuestionReadmeViewProps) {
	const dispatch = useDispatch<QuestionPageDispatch>();

	const [isEditingReadme, setEditingReadme] = useState(false);
	const [confirmDiscardEditModalIsOpen, setConfirmDiscardEditModalOpen] = useState(false);

	const readmeEditorContentRef = useRef(question.description);

	const discardReadmeEdit = () => {
		// TODO: Confirmation message if edited
		readmeEditorContentRef.current = question.description;
		setEditingReadme(false);
	};

	const saveReadme = async () => {
		if (!isEditingReadme) return;

		try {
			await dispatch(
				editQuestion({
					description: readmeEditorContentRef.current,
				})
			);
			setEditingReadme(false);
		} catch (error) {
			// TODO: Set error message
			console.error('Failed to edit description:', error);
			alert('Unable to edit description, please try again later.');
		}
	};

	return (
		<div className="flex h-full flex-col">
			<MarkdownView contentRef={readmeEditorContentRef} readOnly={!isEditingReadme} />
			{isEditingReadme ? (
				<div className="absolute inset-x-3 bottom-5 flex justify-between">
					<Button
						variant="soft"
						color="neutral"
						onClick={() => setConfirmDiscardEditModalOpen(true)}
					>
						Cancel
					</Button>
					<Button color="success" onClick={saveReadme}>
						Save
					</Button>
				</div>
			) : (
				<div className="absolute right-5 bottom-3 flex justify-end">
					<IconButton variant="solid" size="lg" onClick={() => setEditingReadme(true)}>
						<EditIcon />
					</IconButton>
				</div>
			)}

			<ConfirmModal
				title="Discard Edit"
				message="Do you really wish to discard your edits? This cannot be undone."
				open={confirmDiscardEditModalIsOpen}
				dismiss={() => setConfirmDiscardEditModalOpen(false)}
				action={discardReadmeEdit}
			/>
		</div>
	);
}
