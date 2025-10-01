import type { CoursePageStates } from '@client/stores/course/store';
import { useReduxSelector } from '@client/utils/hooks';
import { Button, Typography } from '@mui/joy';
import type { IQuestion, IQuestionId } from '@shared/types/model/Question';
import { useCallback, useState } from 'react';
import QuestionsImportModal from './QuestionsImportModal';
import QuestionTable from './QuestionTable';

export default function CourseQuestions() {
	const course = useReduxSelector<CoursePageStates>('course');

	const [selectedQuestions, setSelectedQuestions] = useState<Record<IQuestionId, IQuestion>>({});
	const [deletionConfirmModalIsOpen, setDeletionConfirmModalOpen] = useState(false);

	const deleteSelectedQuestions = useCallback(() => {
		// TODO: implement
	}, [selectedQuestions]);

	return (
		<div className="flex flex-col gap-2 px-15 py-10">
			<div className="flex justify-between">
				<Typography level="h2">{course.name} - Questions</Typography>
				<div className="flex">
					<QuestionsImportModal courseId={course.id} />
					{Object.keys(selectedQuestions).length > 0 && (
						<>
							<Button variant="plain" onClick={() => setDeletionConfirmModalOpen(true)}>
								Delete
							</Button>
						</>
					)}
				</div>
			</div>
			<QuestionTable
				questions={course.questions}
				selectedQuestions={selectedQuestions}
				setSelectedQuestions={setSelectedQuestions}
			/>
		</div>
	);
}
