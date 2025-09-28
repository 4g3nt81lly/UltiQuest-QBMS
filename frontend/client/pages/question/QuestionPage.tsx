import type { QuestionPageStates } from '@client/stores/question/store';
import { useReduxSelector } from '@client/utils/hooks';
import { Typography } from '@mui/joy';
import { QuestionSourceType } from '@shared/types/model/Question';

export default function QuestionPage() {
	const question = useReduxSelector<QuestionPageStates>('question');
	return (
		<div className="flex size-full flex-col gap-3">
			<Typography level="h2">{question.title}</Typography>
			{question.source === QuestionSourceType.PRAIRIELEARN && (
				<iframe className="h-full" src={`/pl/question/${question.metadata.qid}`} />
			)}
		</div>
	);
}
