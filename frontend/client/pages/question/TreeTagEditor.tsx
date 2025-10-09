import TreeTagsGraphView, {
	getTreeTagComponents,
	getTreeTagInfo,
} from '@client/components/TreeTagsGraphView';
import { Button, Chip, Typography } from '@mui/joy';
import type { IQuestion, IQuestionTreeTag } from '@shared/types/model/Question';
import type { Nullable } from '@shared/types/utility';
import apiController from '@shared/utils/APIController';
import { StatusCodes } from 'http-status-codes';
import { useState } from 'react';

export type TreeTagEditorProps = {
	question: IQuestion;
};

export default function TreeTagEditor({ question }: TreeTagEditorProps) {
	const [isTagging, setIsTagging] = useState(false);
	const [taggingError, setTaggingError] = useState<Nullable<string>>(null);

	const treeTagComponents = getTreeTagComponents(question);
	const { uniqueTreeTags, totalNodeCount } = getTreeTagInfo(treeTagComponents);

	const handleTagQuestion = async () => {
		setIsTagging(true);
		try {
			const newTreeTags = (
				(await apiController.default.put(`/question/${question.id}/tag`, null, {
					expectedStatusCodes: [StatusCodes.OK],
				})) as { tags: IQuestionTreeTag[] }
			).tags;
      // TODO: Set new tree tags instead of reloading the page
		} catch (error: any) {
			setTaggingError((error as Error).message);
		}
		setIsTagging(false);
	};

	return (
		<div className="flex h-[65vh] w-full gap-3">
			<div className="inset-shadow-light flex w-full rounded-md">
				<TreeTagsGraphView treeTagComponents={treeTagComponents} />
			</div>
			<div className="flex max-w-1/4 flex-col justify-between overflow-y-scroll">
				<Typography level="body-md" fontWeight="md" className="sticky top-0 z-100 bg-white pb-2">
					Tree Tags
				</Typography>
				<div className="flex flex-col">
					{totalNodeCount > 0 && (
						<div className="mb-3 flex flex-wrap gap-2">
							{Object.entries(uniqueTreeTags).map(([tagName, reactFlowNodeId]) => (
								<Chip key={tagName}>{tagName}</Chip>
							))}
						</div>
					)}
				</div>
				<div className="sticky bottom-0 flex flex-col gap-2 bg-white pt-3">
					{taggingError && (
						<Typography level="body-sm" color="danger">
							{taggingError}
						</Typography>
					)}
					<Button disabled={isTagging} onClick={handleTagQuestion}>
						{isTagging ? 'Tagging...' : 'Tag the Question'}
					</Button>
				</div>
			</div>
		</div>
	);
}
