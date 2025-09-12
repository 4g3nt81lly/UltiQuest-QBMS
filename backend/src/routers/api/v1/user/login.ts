import bcrypt from 'bcryptjs';
import { StatusCodes } from 'http-status-codes';
import { validate } from 'jsonschema';
import jwt from 'jsonwebtoken';
import { InvalidRequestError, UnauthorizedRequestError } from '~/errors/rest';
import loginPayloadSchema from '~/schemas/user/login.schema.json';
import User, { type IUser } from '~/schemas/user/User';
import { ACCESS_TOKEN_SECRET } from '~/shared/Environment';
import type { AuthUserInfo } from '~/types/auth';
import type { RouterRequestHandler } from '~/types/rest';

const handleLogin: RouterRequestHandler<
	{ message: string; token: string } & IUser,
	{},
	{ email: string; password: string }
> = async (request, response) => {
	const { valid } = validate(request.body, loginPayloadSchema);
	if (!valid) {
		response.status(StatusCodes.BAD_REQUEST);
		throw new InvalidRequestError('Invalid login payload.');
	}
	const { email, password } = request.body;
	const user = await User.findOne({ email }).select('name email password').exec();
	if (user !== null) {
		const passwordMatch = await bcrypt.compare(password, user.password);
		if (passwordMatch) {
			const jwtPayload = <AuthUserInfo>{
				id: user.id,
				username: user.name,
			};
			response.status(StatusCodes.OK);
			return {
				message: 'Login successful.',
				token: jwt.sign(jwtPayload, ACCESS_TOKEN_SECRET),
				...user.toData(),
			};
		}
	}
	response.status(StatusCodes.UNAUTHORIZED);
	throw new UnauthorizedRequestError('Incorrect email or password.');
};

export default handleLogin;
