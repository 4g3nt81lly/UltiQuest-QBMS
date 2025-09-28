import type { ErrorPageStates } from '@client/stores/error/store';
import { useReduxSelector } from '@client/utils/hooks';
import { Typography } from '@mui/joy';

export default function ErrorPage() {
	const errorInfo = useReduxSelector<ErrorPageStates>('info');

	return (
		<div className="flex size-full overflow-y-auto">
			<div className="flex size-full flex-col gap-3 p-20">
				<Typography level="h2">{errorInfo.title}</Typography>
				<Typography level="body-lg">{errorInfo.message}</Typography>
			</div>
		</div>
	);
}
