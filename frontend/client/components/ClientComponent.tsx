import { useLayoutEffect, useState, type ReactNode } from 'react';

export type ClientComponentProps = {
	children: ReactNode | ReactNode[];
};

export default function ClientComponent({ children }: ClientComponentProps) {
	const [shouldRender, setShouldRender] = useState(false);

	useLayoutEffect(() => {
		setShouldRender(true);
		return () => setShouldRender(false);
	}, []);

	return shouldRender ? children : <></>;
}
