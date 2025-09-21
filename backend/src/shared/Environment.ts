import dotenv from 'dotenv';
import { resolve } from 'path';

dotenv.config({ quiet: true });

export const PRODUCTION = process.env.NODE_ENV === 'production';
export const DEVELOPMENT = process.env.NODE_ENV === 'development';

export const PORT = process.env.PORT ?? 4000;

export const MONGODB_URI = process.env.MONGODB_URI;
export const FRONTEND_ORIGIN =
	process.env.FRONTEND_ORIGIN ??
	(PRODUCTION ? 'http://localhost:3000' : 'http://localhost:5173');
export const PRAIRIELEARN_URI = process.env.PRAIRIELEARN_URI ?? 'http://localhost:3000';
export const AI_QUESTION_TAGGER_URI =
	process.env.AI_QUESTION_TAGGER_URI ?? 'http://localhost:5000';

export const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET!;

export const SRC_ROOT = resolve(__dirname, '..');
export const PL_COURSE_QUESTIONS_DIR = resolve(
	SRC_ROOT,
	'../../pl-ultiquest-qbms/questions'
);
