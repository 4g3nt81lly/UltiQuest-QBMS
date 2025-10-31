import ConfirmModal from '@client/components/ConfirmModal';
import { deleteQuestions } from '@client/stores/course/course.actions';
import type {
	CourseSearchResultsPageDispatch,
	CourseSearchResultsPageStates,
} from '@client/stores/course/search/store';
import { useReduxSelector } from '@client/utils/hooks';
import TuneIcon from '@mui/icons-material/Tune';
import { Button, IconButton, Typography } from '@mui/joy';
import { AnimatePresence, motion } from 'motion/react';
import { useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import CourseQuestionsBasicSearchInput from '../CourseQuestionsBasicSearchInput';
import { CourseQuestionSearchMode } from '../questions/CourseQuestions';
import type { CourseQuestionSelection } from '../questions/QuestionTable';
import QuestionTable from '../questions/QuestionTable';

export type CourseSearchResultsProps = {
	questions: CourseSearchResultsPageStates['questions'];
};

export default function CourseSearchResults({ questions }: CourseSearchResultsProps) {
	const dispatch = useDispatch<CourseSearchResultsPageDispatch>();
	const {
		keyword,
		basic: basicQuery,
		advanced: advancedQuery,
	} = useReduxSelector<CourseSearchResultsPageStates, 'query'>('query');

	const [questionSelection, setQuestionSelection] = useState<CourseQuestionSelection>({
		selectedCount: 0,
		selectedQuestions: {},
	});

	const [searchMode, setSearchMode] = useState(CourseQuestionSearchMode.Basic);

	const previousSearchMode = useRef(CourseQuestionSearchMode.Basic);

	const [deletionConfirmModalIsOpen, setDeletionConfirmModalOpen] = useState(false);

	const { selectedCount, selectedQuestions } = questionSelection;

	const toggleAdvancedSearch = () => {
		const newSearchMode =
			searchMode === CourseQuestionSearchMode.Basic
				? CourseQuestionSearchMode.Advanced
				: CourseQuestionSearchMode.Basic;
		setSearchMode(newSearchMode);
		previousSearchMode.current = newSearchMode;
	};

	const deleteSelectedQuestions = async () => {
		await dispatch(deleteQuestions({ selectedQuestions }));
		setQuestionSelection({ selectedCount: 0, selectedQuestions: {} });
	};

	return (
		<div className="flex flex-col px-15 py-10">
			<div className="sticky top-0 z-1000 flex flex-col gap-2 bg-white">
				<div className="mb-3 flex justify-between">
					<Typography level="h2">
						Search: {questions.length} Result{questions.length === 1 ? '' : 's'}
					</Typography>
					<div className="flex gap-3">
						{selectedCount > 0 && (
							<Button
								variant="soft"
								color="danger"
								onClick={() => setDeletionConfirmModalOpen(true)}
							>
								Delete
							</Button>
						)}
					</div>
				</div>
				<div key="search-bar" className="flex items-center justify-between gap-2">
					<CourseQuestionsBasicSearchInput
						defaultSearchKeyword={keyword}
						defaultClauseOptions={basicQuery ?? []}
					/>
					<IconButton onClick={toggleAdvancedSearch}>
						<TuneIcon />
					</IconButton>
				</div>
			</div>
			<AnimatePresence>
				{searchMode !== CourseQuestionSearchMode.Advanced && (
					<motion.div className="flex" layout="position">
						<QuestionTable
							questions={questions}
							questionSelection={questionSelection}
							setQuestionSelection={setQuestionSelection}
						/>
					</motion.div>
				)}
			</AnimatePresence>
			<ConfirmModal
				title="Question Deletion"
				message={`Are you sure you want to delete ${selectedCount} selected questions?`}
				open={deletionConfirmModalIsOpen}
				dismiss={() => setDeletionConfirmModalOpen(false)}
				action={deleteSelectedQuestions}
			/>
		</div>
	);
}
