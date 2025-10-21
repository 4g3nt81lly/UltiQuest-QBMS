import ConfirmModal from '@client/components/ConfirmModal';
import type { CourseQuestionsPageStates } from '@client/stores/course/questions/store';
import { Button, Typography } from '@mui/joy';
import type { IQuestion, IQuestionId } from '@shared/types/model/Question';
import apiController from '@shared/utils/APIController';
import { StatusCodes } from 'http-status-codes';
import { useCallback, useState } from 'react';
import QuestionsImportModal from './QuestionsImportModal';
import QuestionTable from './QuestionTable';

export type CourseQuestionsProps = {
	course: CourseQuestionsPageStates['course'];
};

export type CourseQuestionSelection = {
	selectedCount: number;
	selectedQuestions: Record<IQuestionId, IQuestion>;
};

export default function CourseQuestions({ course }: CourseQuestionsProps) {
	const [questionSelection, setQuestionSelection] = useState<CourseQuestionSelection>({
		selectedCount: 0,
		selectedQuestions: {},
	});
	const { selectedCount, selectedQuestions } = questionSelection;
	const [deletionConfirmModalIsOpen, setDeletionConfirmModalOpen] = useState(false);

	const deleteSelectedQuestions = useCallback(async () => {
		const deleteRequestParams = Object.values(selectedQuestions)
			.map((selectedQuestion) => `id=${encodeURIComponent(selectedQuestion.id)}`)
			.join('&');
		try {
			await apiController.default.delete(`/course/${course.id}/questions?${deleteRequestParams}`, {
				expectedStatusCodes: [StatusCodes.OK],
			});
			window.location.reload();
		} catch (error) {
			const errorMessage = (error as Error).message;
			console.error(errorMessage);
			// TODO: Use modal to display error messages
			alert(`Failed to delete selected questions: ${errorMessage}`);
		}
	}, [course.id, selectedQuestions]);

	return (
		<div className="flex flex-col gap-2 px-15 py-10">
			<div className="flex justify-between">
				<Typography level="h2">Questions</Typography>
				<div className="flex gap-3">
					{selectedCount > 0 && (
						<Button variant="soft" color="danger" onClick={() => setDeletionConfirmModalOpen(true)}>
							Delete
						</Button>
					)}
					<QuestionsImportModal courseId={course.id} />
				</div>
			</div>
			<QuestionTable
				questions={course.questions}
				questionSelection={questionSelection}
				setQuestionSelection={setQuestionSelection}
			/>
			<ConfirmModal
				title="Question Deletion"
				message={`Are you sure you want to delete ${selectedCount} selected questions?`}
				isOpen={deletionConfirmModalIsOpen}
				setModalOpen={setDeletionConfirmModalOpen}
				action={deleteSelectedQuestions}
			/>
		</div>
	);
}
