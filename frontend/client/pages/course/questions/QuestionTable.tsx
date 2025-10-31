import type { ReactSetter } from '@client/types';
import { KeyboardArrowLeft, KeyboardArrowRight } from '@mui/icons-material';
import { Checkbox, Chip, IconButton, Link, Option, Select, Table, Typography } from '@mui/joy';
import {
	questionSourceTypeDisplayName,
	type IQuestion,
	type IQuestionId,
	type Questions,
} from '@shared/types/model/Question';
import type { Optional } from '@shared/types/utility';
import { useState, type ReactNode } from 'react';

export type QuestionTableColumn =
	| 'title'
	| 'description'
	| 'source'
	| 'plainTags'
	| 'createdAt'
	| 'updatedAt';

const questionTableColumnHeaders: Record<QuestionTableColumn, string> = {
	title: 'Title',
	description: 'Description',
	source: 'Source',
	plainTags: 'Tags',
	createdAt: 'Creation Date',
	updatedAt: 'Last Modified',
};

const questionTableRowComponents: Partial<
	Record<QuestionTableColumn, (question: IQuestion) => ReactNode>
> = {
	title: (question) => <Link href={`./question/${question.id}`}>{question.title}</Link>,
	description: (question) => {
		return question.description.trim().length === 0 ? (
			<Typography level="body-sm" textColor="text.tertiary">
				No description.
			</Typography>
		) : (
			<Typography level="body-sm" className="paragraph-clamp-3">
				{question.description}
			</Typography>
		);
	},
	source: (question) => questionSourceTypeDisplayName.get(question.source)!,
	plainTags: (question) => (
		<div className="flex flex-wrap gap-2 py-1">
			{question.plainTags.map((tag, index) => (
				<Chip key={`${index}: ${tag}`} size="sm">
					{tag}
				</Chip>
			))}
		</div>
	),
	createdAt: (question) => new Date(question.createdAt).toLocaleDateString(),
	updatedAt: (question) => new Date(question.updatedAt).toLocaleDateString(),
};

export type CourseQuestionSelection = {
	selectedCount: number;
	selectedQuestions: Record<IQuestionId, IQuestion>;
};

export type QuestionTableProps = {
	questions: Questions;
	questionSelection: CourseQuestionSelection;
	setQuestionSelection: ReactSetter<CourseQuestionSelection>;
};

export default function QuestionTable(props: QuestionTableProps) {
	const {
		questions,
		questionSelection: { selectedCount, selectedQuestions },
		setQuestionSelection: setSelectedQuestions,
	} = props;

	const [questionsPerPage, setQuestionsPerPage] = useState(questionsPerPagePresets[0]);
	const [pageNumber, setPageNumber] = useState(1);

	const [columns, setColumns] = useState<QuestionTableColumn[]>([
		'title',
		'description',
		'plainTags',
		'createdAt',
		'source',
	]);
	// TODO: Implement header sorting
	const [sortDescriptor, setSortDescriptor] = useState<Optional<QuestionTableColumn>>();

	const pageLowerIndex = (pageNumber - 1) * questionsPerPage;
	const pageUpperIndex = pageLowerIndex + questionsPerPage;
	const totalQuestions = questions.length;
	const totalPageCount = Math.max(
		Math.floor(totalQuestions / questionsPerPage) + (totalQuestions % questionsPerPage ? 1 : 0),
		1
	);

	const selectedQuestionEntries = Object.entries(selectedQuestions);
	const noSelection = selectedQuestionEntries.length === 0;
	const allQuestionsSelected = selectedQuestionEntries.length === questions.length;

	const handleSelectAllQuestions = () => {
		// TODO: test if this triggers re-render
		const selected = noSelection || !allQuestionsSelected;
		const newSelectedQuestions: typeof selectedQuestions = {};
		let newSelectedCount: number;
		if (selected) {
			for (const question of questions) {
				newSelectedQuestions[question.id] = question;
			}
			newSelectedCount = questions.length;
		} else {
			newSelectedCount = 0;
		}
		setSelectedQuestions({
			selectedCount: newSelectedCount,
			selectedQuestions: newSelectedQuestions,
		});
	};

	const handleSelectQuestion = (question: IQuestion, selected: boolean) => {
		const newSelectedQuestions = { ...selectedQuestions, [question.id]: question };
		if (!selected) {
			delete newSelectedQuestions[question.id];
		}
		setSelectedQuestions({
			selectedCount: selectedCount + (selected ? 1 : -1),
			selectedQuestions: newSelectedQuestions,
		});
	};

	return (
		<div className="flex flex-col">
			<Table sx={{ '--TableCell-headBackground': 'transparent' }}>
				<thead>
					<tr>
						<th className="w-7 text-center">
							<Checkbox
								indeterminate={!noSelection && !allQuestionsSelected}
								checked={!noSelection && allQuestionsSelected}
								onChange={handleSelectAllQuestions}
							/>
						</th>
						{columns.map((column) => (
							<th key={column} className="pb-3">
								{questionTableColumnHeaders[column]}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{questions.slice(pageLowerIndex, pageUpperIndex).map((question) => {
						return (
							<QuestionTableRow
								key={question.id}
								question={question}
								columns={columns}
								selected={!!selectedQuestions[question.id]}
								setSelected={(selected) => handleSelectQuestion(question, selected)}
							/>
						);
					})}
				</tbody>
			</Table>
			<hr className="mt-2 mb-3 w-full border-gray-50" />
			<QuestionTablePaginationFooter
				lowerIndex={pageLowerIndex + 1}
				upperIndex={pageUpperIndex}
				totalQuestions={totalQuestions}
				totalPageCount={totalPageCount}
				questionsPerPage={questionsPerPage}
				setQuestionsPerPage={setQuestionsPerPage}
				pageNumber={pageNumber}
				setPageNumber={setPageNumber}
			/>
		</div>
	);
}

type QuestionTableRowProps = {
	question: IQuestion;
	columns: QuestionTableColumn[];
	selected: boolean;
	setSelected(selected: boolean): void;
};

function QuestionTableRow(props: QuestionTableRowProps) {
	const { question, columns, selected, setSelected } = props;

	// TODO: Create accordion for tree tag preview
	const [expanded, setExpanded] = useState(false);

	return (
		<tr tabIndex={-1}>
			<th scope="row" className="text-center">
				<Checkbox
					checked={selected}
					onChange={(event) => setSelected(event.target.checked)}
					tabIndex={-1}
				/>
			</th>
			{columns.map((column) => {
				return (
					<td key={`${question.id}: ${column}`}>
						{questionTableRowComponents[column]?.(question) ?? question[column]}
					</td>
				);
			})}
		</tr>
	);
}

type QuestionTablePaginationFooterProps = {
	lowerIndex: number;
	upperIndex: number;
	totalQuestions: number;
	totalPageCount: number;
	questionsPerPage: number;
	setQuestionsPerPage: ReactSetter<number>;
	pageNumber: number;
	setPageNumber: ReactSetter<number>;
};

const questionsPerPagePresets = [10, 20, 30, 40, 50, 100];

function QuestionTablePaginationFooter(props: QuestionTablePaginationFooterProps) {
	const {
		lowerIndex,
		upperIndex,
		totalQuestions,
		totalPageCount,
		questionsPerPage,
		setQuestionsPerPage,
		pageNumber,
		setPageNumber,
	} = props;

	return (
		<div className="flex items-center justify-end gap-5">
			<div className="flex items-center gap-2">
				<Typography>Questions per page:</Typography>
				<Select
					size="md"
					value={questionsPerPage}
					onChange={(_event, newValue) => setQuestionsPerPage(newValue!)}
				>
					{questionsPerPagePresets.map((rowCount) => (
						<Option key={rowCount} value={rowCount}>
							{rowCount}
						</Option>
					))}
				</Select>
			</div>
			<Typography>
				Page {pageNumber} of {totalPageCount} ({lowerIndex}-{upperIndex} of {totalQuestions})
			</Typography>
			<div className="flex gap-2">
				<IconButton
					variant="outlined"
					size="sm"
					disabled={pageNumber <= 1}
					onClick={() => setPageNumber((pageNumber) => Math.max(pageNumber - 1, 0))}
				>
					<KeyboardArrowLeft />
				</IconButton>
				<IconButton
					variant="outlined"
					size="sm"
					disabled={pageNumber >= totalPageCount}
					onClick={() => setPageNumber((pageNumber) => Math.min(pageNumber + 1, totalPageCount))}
				>
					<KeyboardArrowRight />
				</IconButton>
			</div>
		</div>
	);
}
