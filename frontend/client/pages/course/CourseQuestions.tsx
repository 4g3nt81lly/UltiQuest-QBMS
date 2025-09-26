import type { CoursePageStates } from '@client/stores/course/store';
import { useReduxSelector } from '@client/utils/hooks';
import QuestionsImportModal from './QuestionsImportModal';

export default function CourseQuestions() {
	const course = useReduxSelector<CoursePageStates>('course');

	return (
		<div className="flex flex-col gap-2">
			<h1>{course.name} - Questions</h1>
			<ol>
				{course.questions.map((question) => (
					<li key={question.id}>
						<a href={`/question/${question.id}`}>{question.title}</a>
					</li>
				))}
			</ol>
			<QuestionsImportModal courseId={course.id} />
		</div>
	);
}
