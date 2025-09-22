import { StyledEngineProvider } from '@mui/material/styles';
import React from 'react';

export type ServerComponentProps = {
	children: React.ReactNode;
};

export default function ServerComponent({ children }: ServerComponentProps) {
	return (
		<React.StrictMode>
			<StyledEngineProvider enableCssLayer>{children}</StyledEngineProvider>
		</React.StrictMode>
	);
}
