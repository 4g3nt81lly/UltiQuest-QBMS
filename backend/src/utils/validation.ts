import { validate } from 'jsonschema';
import type { ValidatorProps } from 'mongoose';
import { QuestionSourceType } from '~/schemas/question/Question';
import plQuestionMetadataSchema from '~/schemas/question/pl-question-metadata.schema.json';
import questionTreeTagSchema from '~/schemas/question/question-tree-tag.schema.json';

export function isPresent<T>(data: T | null | undefined): data is T {
	return data !== undefined && data !== null;
}

export function isPlainObject(object: any) {
	return object?.constructor === Object;
}

export function validateQuestionTreeTags(value: any, props: ValidatorProps) {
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
			validate(JSON.parse(tag), questionTreeTagSchema, { throwFirst: true });
		} catch (error: any) {
			props.value = tag;
			props.reason = error;
			return false;
		}
	}
	return true;
}

export function validateQuestionMetadata(value: any, source: QuestionSourceType) {
	const questionMetadataSchemas: Record<QuestionSourceType, any> = {
		[QuestionSourceType.PRAIRIELEARN]: plQuestionMetadataSchema,
	};
	if (typeof value !== 'string') {
		return false;
	}
	try {
		const parsed = JSON.parse(value.trim());
		const schema = questionMetadataSchemas[source];
		if (schema) {
			validate(parsed, schema, { throwFirst: true });
		}
		return true;
	} catch {
		return false;
	}
}
