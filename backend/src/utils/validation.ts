import { validate } from 'jsonschema';
import { QuestionSourceType } from '~/schemas/question/Question';
import plQuestionMetadataSchema from '~/schemas/question/pl-question-metadata.schema.json';

export function isPresent<T>(data: T | null | undefined): data is T {
	return data !== undefined && data !== null;
}

export function isPlainObject(object: any) {
	return object?.constructor === Object;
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
