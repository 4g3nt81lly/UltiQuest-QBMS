import ConfirmModal from '@client/components/ConfirmModal';
import MarkdownView from '@client/components/MarkdownView';
import { editQuestion } from '@client/stores/question/question.slice';
import type { QuestionPageDispatch } from '@client/stores/question/store';
import EditIcon from '@mui/icons-material/Edit';
import { Button, IconButton } from '@mui/joy';
import { QuestionContentType, type IQuestion } from '@shared/types/model/Question';
import { useRef, useState } from 'react';
import { useDispatch } from 'react-redux';

export type QuestionContentEditorProps = {
	question: IQuestion;
};

export default function QuestionContentEditor({ question }: QuestionContentEditorProps) {
	const dispatch = useDispatch<QuestionPageDispatch>();

	const [isEditingContent, setEditingContent] = useState(false);
	const [confirmDiscardEditModalIsOpen, setConfirmDiscardEditModalOpen] = useState(false);

	const contentEditorContentRef = useRef(question.content);

	const discardContentEdit = () => {
		// TODO: Confirmation message if edited
		contentEditorContentRef.current = question.content;
		setEditingContent(false);
	};

	const saveContent = async () => {
		if (!isEditingContent) return;

		try {
			await dispatch(
				editQuestion({
					content: contentEditorContentRef.current,
				})
			);
			setEditingContent(false);
		} catch {
			// TODO: Set error message
		}
	};

	return (
		<>
			<MarkdownView
				contentRef={contentEditorContentRef}
				readOnly={!isEditingContent}
				supportedViewMode={
					question.contentType === QuestionContentType.MARKDOWN
						? ['rich-text', 'source']
						: ['source']
				}
				initialViewMode="source"
				endDecorator={
					isEditingContent ? (
						<div className="sticky bottom-5 flex justify-between">
							<Button
								variant="soft"
								color="neutral"
								onClick={() => setConfirmDiscardEditModalOpen(true)}
							>
								Cancel
							</Button>
							<Button color="success" onClick={saveContent}>
								Save
							</Button>
						</div>
					) : (
						<div className="sticky right-5 bottom-5 flex justify-end">
							<IconButton variant="solid" size="lg" onClick={() => setEditingContent(true)}>
								<EditIcon />
							</IconButton>
						</div>
					)
				}
			/>
			<ConfirmModal
				title="Discard Edit"
				message="Do you really wish to discard your edits? This cannot be undone."
				open={confirmDiscardEditModalIsOpen}
				dismiss={() => setConfirmDiscardEditModalOpen(false)}
				action={discardContentEdit}
			/>
		</>
	);
}
