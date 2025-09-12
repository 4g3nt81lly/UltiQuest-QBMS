import { validate } from 'jsonschema';
import type { ValidatorProps } from 'mongoose';
import tagSchema from '~/schemas/tag.schema.json';

export function isPlainObject(object: any) {
	return object?.constructor === Object;
}

export function validateQuestionResultTags(value: any, props: ValidatorProps) {
	if (!Array.isArray(value)) {
		return false;
	}
	for (let index = 0; index < value.length; index++) {
		const tag = value[index];
		if (typeof tag !== 'string') {
			props.value = tag;
			props.reason = new TypeError(`Invalid result tag type at position ${index}`);
			return false;
		}
		try {
			validate(JSON.parse(tag), tagSchema, { throwFirst: true });
		} catch (error: any) {
			props.value = tag;
			props.reason = error;
			return false;
		}
	}
	return true;
}
