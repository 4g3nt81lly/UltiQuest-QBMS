import { APIRequestError, APIResponseError } from './errors/rest';
import apiController from './utils/APIController';

export default {
	apiController,

	error: {
		APIResponseError,
		APIRequestError,
	},
};
