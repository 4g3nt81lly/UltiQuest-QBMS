import { RouterConfig } from '../types/rest';
import APIRouter from './api/v1/config';

// FIXME: Most endpoints accept (ignore) extra keys in request body

export default {
	routers: [APIRouter],
} satisfies RouterConfig as RouterConfig;
