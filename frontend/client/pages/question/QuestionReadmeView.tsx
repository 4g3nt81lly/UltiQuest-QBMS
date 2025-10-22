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
		} catch {
			// TODO: Set error message
		}
	};

	return (
		<div className="flex h-[70vh] flex-col overflow-y-scroll border-2">
			<MarkdownView contentRef={readmeEditorContentRef} readOnly={!isEditingReadme} />
			{isEditingReadme ? (
				<div className="absolute bottom-5 flex w-full justify-between">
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
				<div className="absolute right-5 bottom-5 flex justify-end">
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
