import type { ErrorPageStates } from '@client/stores/error/store';
import { useReduxSelector } from '@client/utils/hooks';

export default function ErrorPage() {
	const errorInfo = useReduxSelector<ErrorPageStates>('info');

	return (
		<div className="size-full overflow-x-auto p-20">
			<div className="flex items-center justify-center">
				<div className="flex size-full flex-col gap-1">
					<h1>{errorInfo.title}</h1>
					<p>{String.raw`${errorInfo.message}`}</p>
				</div>
			</div>
		</div>
	);
}
