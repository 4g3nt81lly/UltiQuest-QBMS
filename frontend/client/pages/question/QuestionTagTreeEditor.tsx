import TagTreeEditor from '@client/components/TagTree/TagTreeEditor';
import { Button, Typography } from '@mui/joy';
import type { IQuestion } from '@shared/types/model/Question';
import type { Nullable } from '@shared/types/utility';
import { useState } from 'react';

export type TreeTagEditorProps = {
	question: IQuestion;
};

export default function QuestionTagTreeEditor({ question }: TreeTagEditorProps) {
	const [isTagging, setIsTagging] = useState(false);
	const [taggingError, setTaggingError] = useState<Nullable<string>>(null);

	const handleTagQuestion = async () => {
		setIsTagging(true);
		try {
			// TODO: Question tagging endpoint invocation
		} catch (error: any) {
			setTaggingError((error as Error).message);
		}
		setIsTagging(false);
	};

	return (
		<div className="flex h-[65vh] w-full gap-3">
			<div className="inset-shadow-light flex w-full rounded-md">
				<TagTreeEditor />
			</div>
			<div className="flex max-w-1/4 flex-col justify-between overflow-y-scroll">
				<Typography level="body-md" fontWeight="md" className="sticky top-0 z-100 bg-white pb-2">
					Tree Tags
				</Typography>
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
