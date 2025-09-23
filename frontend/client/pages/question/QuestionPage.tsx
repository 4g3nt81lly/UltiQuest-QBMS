import type { QuestionPageStates } from '@client/stores/question/store';
import { useReduxSelector } from '@client/utils/hooks';
import { QuestionSourceType } from '@shared/types/model/Question';

export default function QuestionPage() {
	const question = useReduxSelector<QuestionPageStates>('question');
	return (
		<div className="flex size-full flex-col gap-3">
			{question.title}
			{question.source === QuestionSourceType.PRAIRIELEARN && (
				<iframe className="h-full" src={`/pl/question/${question.metadata.qid}`} />
			)}
		</div>
	);
}
