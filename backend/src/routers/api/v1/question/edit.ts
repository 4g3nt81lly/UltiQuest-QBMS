import { type EditQuestionPayload } from '~/schemas/question/edit-question.schema';
import type { RouterRequestHandler } from '~/types/rest';

const handleEditQuestion: RouterRequestHandler<'OK', {}, EditQuestionPayload> = async (
	request,
	response
) => {
    // TODO
	return 'OK' as const;
};

export default handleEditQuestion;
