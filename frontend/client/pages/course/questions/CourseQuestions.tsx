import ConfirmModal from '@client/components/ConfirmModal';
import type { CourseQuestionsPageStates } from '@client/stores/course/questions/store';
import SearchIcon from '@mui/icons-material/Search';
import TuneIcon from '@mui/icons-material/Tune';
import { Button, IconButton, Input, Typography } from '@mui/joy';
import type { IQuestion, IQuestionId } from '@shared/types/model/Question';
import type { Nullable } from '@shared/types/utility';
import apiController from '@shared/utils/APIController';
import { StatusCodes } from 'http-status-codes';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useRef, useState } from 'react';
import QuestionsImportModal from './QuestionsImportModal';
import QuestionTable from './QuestionTable';

export type CourseQuestionsProps = {
	course: CourseQuestionsPageStates['course'];
};

export type CourseQuestionSelection = {
	selectedCount: number;
	selectedQuestions: Record<IQuestionId, IQuestion>;
};

export enum CourseQuestionSearchMode {
	Basic = 1,
	Advanced = 2,
}

export default function CourseQuestions({ course }: CourseQuestionsProps) {
	const [questionSelection, setQuestionSelection] = useState<CourseQuestionSelection>({
		selectedCount: 0,
		selectedQuestions: {},
	});
	const [searchMode, setSearchMode] = useState<Nullable<CourseQuestionSearchMode>>(null);
	// FIXME: Use server-side filtering instead
	const [filteredQuestions, setFilteredQuestions] = useState<IQuestion[]>(course.questions);

	const [deletionConfirmModalIsOpen, setDeletionConfirmModalOpen] = useState(false);

	const searchString = useRef('');
	const previousSearchMode = useRef(CourseQuestionSearchMode.Basic);

	const { selectedCount, selectedQuestions } = questionSelection;

	const toggleSearch = () => {
		setSearchMode((searchMode) => (searchMode ? null : previousSearchMode.current));
	};

	const toggleAdvancedSearch = () => {
		if (!searchMode) return;
		const newSearchMode =
			searchMode === CourseQuestionSearchMode.Basic
				? CourseQuestionSearchMode.Advanced
				: CourseQuestionSearchMode.Basic;
		setSearchMode(newSearchMode);
		previousSearchMode.current = newSearchMode;
	};

	const searchTitleKeyword = () => {
		// Deselect selected questions first
		setQuestionSelection({ selectedCount: 0, selectedQuestions: {} });
		const searchTitleString = searchString.current;
		const filtered = course.questions.filter((question) =>
			question.title.includes(searchTitleString)
		);
		setFilteredQuestions(filtered);
	};

	const deleteSelectedQuestions = useCallback(async () => {
		const deleteRequestParams = Object.values(selectedQuestions)
			.map((selectedQuestion) => `id=${encodeURIComponent(selectedQuestion.id)}`)
			.join('&');
		try {
			await apiController.default.delete(`/course/${course.id}/questions?${deleteRequestParams}`, {
				expectedStatusCodes: [StatusCodes.OK],
			});
			window.location.reload();
		} catch (error) {
			const errorMessage = (error as Error).message;
			console.error(errorMessage);
			// TODO: Use modal to display error messages
			alert(`Failed to delete selected questions: ${errorMessage}`);
		}
	}, [course.id, selectedQuestions]);

	return (
		<div className="flex flex-col px-15 py-10">
			<motion.div className="sticky top-0 z-1000 flex flex-col gap-2 bg-white" layout>
				<motion.div className="mb-3 flex justify-between" layout="position">
					<Typography level="h2">Questions</Typography>
					<div className="flex gap-3">
						<IconButton onClick={toggleSearch}>
							<SearchIcon />
						</IconButton>
						{selectedCount > 0 && (
							<Button
								variant="soft"
								color="danger"
								onClick={() => setDeletionConfirmModalOpen(true)}
							>
								Delete
							</Button>
						)}
						<QuestionsImportModal courseId={course.id} />
					</div>
				</motion.div>
				<AnimatePresence mode="popLayout">
					{searchMode && (
						<motion.div
							key="search-bar"
							className="flex items-center justify-between gap-2"
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							exit={{ opacity: 0 }}
							layout="position"
						>
							<Input
								type="search"
								onKeyDown={(event) => {
									if (event.key === 'Enter') searchTitleKeyword();
								}}
								defaultValue={searchString.current}
								onChange={(event) => (searchString.current = event.target.value)}
								placeholder="Search..."
								endDecorator={
									<IconButton onClick={searchTitleKeyword}>
										<SearchIcon />
									</IconButton>
								}
								className="w-full"
							/>
							<IconButton onClick={toggleAdvancedSearch}>
								<TuneIcon />
							</IconButton>
						</motion.div>
					)}
				</AnimatePresence>
			</motion.div>
			<AnimatePresence>
				{searchMode !== CourseQuestionSearchMode.Advanced && (
					<motion.div className="flex" layout="position">
						<QuestionTable
							questions={filteredQuestions}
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
