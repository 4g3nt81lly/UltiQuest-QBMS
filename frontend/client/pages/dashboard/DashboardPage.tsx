import type { DashboardState } from '@client/types/dashboard/store';
import { useReduxSelector } from '@client/utils/hooks';

export default function DashboardPage() {
	const questions = useReduxSelector<DashboardState>('questions');

	return (
		<div className='flex flex-col gap-1 items-center'>
			<h1>Questions</h1>
			<div className='flex flex-col gap-2'>
				{questions.map((question) => (
					<span key={question.id}>{question.title}</span>
				))}
			</div>
		</div>
	);
}
