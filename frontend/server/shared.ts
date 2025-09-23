import dotenv from 'dotenv';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config({ quiet: true });

export const __server_dirname = dirname(fileURLToPath(import.meta.url));

/* Environment Variables */

export const PRODUCTION = process.env.NODE_ENV === 'production';

export const API_BASE_URL =
	process.env.NODE_API_BASE_URL ?? 'http://localhost:4000/api/v1';

export const SOCKET_BASE_URL =
	process.env.VITE_SOCKET_BASE_URL ?? 'http://localhost:4000';

export const PRAIRIELEARN_BASE_URL =
	process.env.NODE_PRAIRIELEARN_BASE_URL ?? 'http://localhost:9000';

/* Constants */

export const Constants = {
	COOKIE_ACCESS_TOKEN_KEY: 'access-token',
};
