import { StatusCodes } from 'http-status-codes';
import mongoose from 'mongoose';
import { InvalidRequestError } from '~/errors/rest';
import { InternalServerError, NotFoundError } from '~/errors/server';
import { validateCourseId } from '~/middleware/course';
import type { IQuestion } from '~/schemas/question/Question';
import Question from '~/schemas/question/Question';
import type { RouterRequestHandler } from '~/types/rest';

const handleDeleteQuestion: RouterRequestHandler<
	IQuestion,
	{ questionId: string }
> = async (request, response) => {
    const { questionId } = request.params;
    let question;
    try {
        question = await Question.findById(questionId);
    } catch (error) {
        if (error instanceof mongoose.Error.CastError) {
            throw new InvalidRequestError('Invalid question ID.');
        }
        throw new InternalServerError();
    }
    if (question === null) {
        throw new NotFoundError(`No question with ID ${questionId} was found.`);
    }
    const { course: courseId } = question;
    await validateCourseId(courseId, response);

    try {
        await question.deleteOne();
    } catch (error) {
        throw new InternalServerError();
    }
    response.status(StatusCodes.OK);
    return question.toData();
};

export default handleDeleteQuestion;
