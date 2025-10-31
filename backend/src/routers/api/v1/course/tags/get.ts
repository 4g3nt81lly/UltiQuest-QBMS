import { StatusCodes } from 'http-status-codes';
import { validate } from 'jsonschema';
import { InternalServerError } from '~/errors/api';
import { InvalidRequestError } from '~/errors/rest';
import type { ICourseDocument } from '~/schemas/course/Course';
import Question from '~/schemas/question/Question';
import getTagsQuerySchema from '~/schemas/tag/get-tags-query.schema.json';
import type { ITreeTagNode } from '~/schemas/tag/TreeTagNode';
import TreeTagNode from '~/schemas/tag/TreeTagNode';
import type { RouterRequestHandler } from '~/types/rest';

const handleGetTags: RouterRequestHandler<
	{ plainTags: string[]; treeTags: ITreeTagNode[] },
	{},
	{},
	{ contains?: string | string[] },
	any,
	{ course: ICourseDocument }
> = async (request, response) => {
	const { course } = response.locals;

	const { valid: validQuery } = validate(request.query, getTagsQuerySchema);
	if (!validQuery) {
		throw new InvalidRequestError('Invalid query parameters.');
	}

	const { contains } = request.query;
	const searchNames = (typeof contains === 'string' ? [contains] : contains) ?? [];
	const orExpr = (key: string, ignoreCase: boolean = true) => ({
		$or: searchNames.map((searchName) => ({
			$ne: [
				{
					$indexOfCP: ignoreCase
						? [{ $toLower: key }, searchName.toLowerCase()]
						: [key, searchName],
				},
				-1,
			],
		})),
	});

	const filterPlainTagsExpression =
		searchNames.length > 0
			? { $filter: { input: '$$this', as: 'plainTag', cond: orExpr('$$plainTag') } }
			: '$$this';
	let plainTags: string[];
	try {
		[{ plainTags }] = await Question.aggregate<{ plainTags: string[] }>([
			{ $match: { course: course._id } },
			{
				$group: {
					_id: null,
					plainTags: { $push: '$plainTags' },
				},
			},
			{
				$project: {
					plainTags: {
						$reduce: {
							input: '$plainTags',
							initialValue: [],
							in: { $setUnion: ['$$value', filterPlainTagsExpression] },
						},
					},
				},
			},
		]);
	} catch (error) {
		console.error('Failed to get plain tags:', error);
		throw new InternalServerError();
	}

	const filterTreeTagsExpression = searchNames.length > 0 ? orExpr('$name') : {};
	let treeTags: ITreeTagNode[];
	try {
		treeTags = (
			await TreeTagNode.find({
				course: course._id,
				$expr: filterTreeTagsExpression,
			})
		).map((treeTagNode) => treeTagNode.toData());
	} catch (error) {
		console.error('Failed to get tree tag nodes:', error);
		throw new InternalServerError();
	}

	response.status(StatusCodes.OK);
	return { plainTags, treeTags };
};

export default handleGetTags;
