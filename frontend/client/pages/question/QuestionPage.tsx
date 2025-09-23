import type { QuestionPageStates } from '@client/stores/question/store';
import { useReduxSelector } from '@client/utils/hooks';

export default function QuestionPage() {
	const question = useReduxSelector<QuestionPageStates>('question');
	return <div>{question.title}</div>;
}
