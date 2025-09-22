import type { Nullable } from '@client/types/utility';
import apiController from '@client/utils/APIController';
import InfoOutlined from '@mui/icons-material/InfoOutlined';
import {
	Button,
	Card,
	FormControl,
	FormHelperText,
	FormLabel,
	Input,
	Link,
	Typography,
} from '@mui/joy';
import { StatusCodes } from 'http-status-codes';
import { useState, type FormEvent } from 'react';

export default function LoginPage() {
	const [errorInfo, setErrorInfo] = useState<Nullable<string>>(null);

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const formData = new FormData(event.currentTarget);
		const loginPayload = {
			email: formData.get('email'),
			password: formData.get('password'),
		};
		try {
			await apiController.default.post('/user/login', loginPayload, {
				expectedStatusCodes: [StatusCodes.CREATED],
			});
		} catch (error) {
			return setErrorInfo((error as Error).message);
		}
		window.location.href = '/dashboard';
	};

	const handleInputChange = () => {
		if (errorInfo) {
			setErrorInfo(null);
		}
	};

	return (
		<div className="flex size-full items-center justify-center">
			<form className="relative sm:w-[275px] md:w-[340px]" onSubmit={handleSubmit}>
				<Card variant="outlined" className="h-fit w-full px-7 py-10">
					<Typography level="h3" className="mb-3">
						Sign In
					</Typography>

					<FormControl error={!!errorInfo}>
						<FormLabel>Email</FormLabel>
						<Input placeholder="Your Email" name="email" onChange={handleInputChange} />
					</FormControl>

					<FormControl error={!!errorInfo}>
						<FormLabel>Password</FormLabel>
						<Input
							type="password"
							placeholder="Password"
							name="password"
							onChange={handleInputChange}
						/>
						{errorInfo && (
							<FormHelperText>
								<InfoOutlined />
								{errorInfo}
							</FormHelperText>
						)}
					</FormControl>

					<Button type="submit" className="mt-5">
						Sign in
					</Button>

					<div className="flex gap-2">
						<Typography level="body-sm">Don't have an account?</Typography>
						<Link href="/register" level="body-sm" fontWeight="md">
							Sign up
						</Link>
					</div>
				</Card>
			</form>
		</div>
	);
}
