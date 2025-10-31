import { getTags, type CoursePagesDispatch } from '@client/stores/course/course.actions';
import { useCoursePageNavigate } from '@client/stores/course/hooks';
import type { CourseSearchResultsPageDispatch } from '@client/stores/course/search/store';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import ManageSearchIcon from '@mui/icons-material/ManageSearch';
import SearchIcon from '@mui/icons-material/Search';
import SellIcon from '@mui/icons-material/Sell';
import {
	Autocomplete,
	Chip,
	ChipDelete,
	IconButton,
	ListItem,
	ListItemButton,
	Typography,
	type AutocompleteChangeDetails,
	type AutocompleteChangeReason,
	type AutocompleteInputChangeReason,
} from '@mui/joy';
import type { QuestionQueryClauseOption } from '@shared/types/model/Question';
import {
	questionSourceTypeDisplayName,
	questionSourceTypes,
	selectableQuestionFieldsText,
	type QuestionSelectableField,
} from '@shared/types/model/Question';
import type { Nullable } from '@shared/types/utility';
import {
	useRef,
	useState,
	type HTMLAttributes,
	type MouseEvent,
	type ReactNode,
	type SyntheticEvent,
} from 'react';
import { useDispatch } from 'react-redux';

type SearchQueryClauseSelection = Map<QuestionQueryClauseOption['id'], QuestionQueryClauseOption>;

export type CourseQuestionsBasicSearchInputProps = {
	defaultClauseOptions?: QuestionQueryClauseOption[];
	defaultSearchKeyword?: string;
	onSearch?(keyword: string, options: QuestionQueryClauseOption[]): boolean;
};

export default function CourseQuestionsBasicSearchInput({
	defaultClauseOptions = [],
	defaultSearchKeyword = '',
	onSearch,
}: CourseQuestionsBasicSearchInputProps) {
	const dispatch = useDispatch<CoursePagesDispatch>();
	const navigateToCoursePage = useCoursePageNavigate();

	const [searchKeyword, setSearchKeyword] = useState(defaultSearchKeyword);
	const [searchQueryOptionsIsLoading, setSearchQueryOptionsIsLoading] = useState(false);
	const [searchQueryOptions, setSearchQueryOptions] = useState(defaultClauseOptions);
	const selectedSearchQueryOptions = useRef<SearchQueryClauseSelection>(
		new Map(
			defaultClauseOptions.map((defaultClauseOption) => [
				defaultClauseOption.id,
				defaultClauseOption,
			])
		)
	);

	const searchInputDebounceTimeoutId = useRef<Nullable<ReturnType<typeof setTimeout>>>(null);

	const performSearch = () => {
		const keyword = searchKeyword.trim();
		const clauseOptions = [...selectedSearchQueryOptions.current.values()];
		const shouldSearch = onSearch?.(keyword, clauseOptions) ?? true;
		if (!shouldSearch) return;

		navigateToCoursePage(getBasicSearchParamString(keyword, clauseOptions));
	};

	const handleSearchKeywordChange = (keyword: string, reason: AutocompleteInputChangeReason) => {
		if (keyword !== searchKeyword) {
			setSearchKeyword(keyword);
		}
		// Reset debounce timer if one exists
		if (searchInputDebounceTimeoutId.current !== null) {
			clearTimeout(searchInputDebounceTimeoutId.current);
			searchInputDebounceTimeoutId.current = null;
		}
		if (reason === 'clear' || reason === 'reset' || !keyword) {
			setSearchQueryOptions([]);
			setSearchQueryOptionsIsLoading(false);
		} else {
			if (!searchQueryOptionsIsLoading) {
				setSearchQueryOptionsIsLoading(true);
			}
			searchInputDebounceTimeoutId.current = setTimeout(() => {
				const timeoutId = searchInputDebounceTimeoutId.current!;
				// Get query clause options and set loading state to false
				getQueryClauseOptions(selectedSearchQueryOptions.current, keyword, dispatch).then(
					(queryClauseOptions) => {
						if (searchInputDebounceTimeoutId.current !== timeoutId) return;
						// Reset debounce timer
						searchInputDebounceTimeoutId.current = null;

						setSearchQueryOptions(queryClauseOptions);
						setSearchQueryOptionsIsLoading(false);
					}
				);
			}, 0.5 * 1000);
		}
	};

	const handleSearchKeywordFocus = () => {
		if (!searchKeyword) return;
		handleSearchKeywordChange(searchKeyword, 'input');
	};

	const handleSelectedSearchQueryOptionsChange = (
		_event: SyntheticEvent,
		selectedOptions: QuestionQueryClauseOption[],
		reason: AutocompleteChangeReason,
		details?: AutocompleteChangeDetails<QuestionQueryClauseOption>
	) => {
		let targetOption: QuestionQueryClauseOption;
		switch (reason) {
			case 'selectOption':
			case 'createOption':
				targetOption = details!.option;
				selectedSearchQueryOptions.current.set(targetOption.id, targetOption);
				break;
			case 'clear':
				selectedSearchQueryOptions.current.clear();
				if (searchQueryOptions.length > 0) {
					setSearchQueryOptions([]);
				}
				break;
			case 'removeOption':
				targetOption = details!.option;
				selectedSearchQueryOptions.current.delete(targetOption.id);
				// Remove from the options if found

				let shouldUpdateOptions = false;
				const newOptions = searchQueryOptions.filter((option) => {
					if (option.id === targetOption.id) {
						shouldUpdateOptions = true;
						return false;
					}
					return true;
				});
				if (shouldUpdateOptions) {
					setSearchQueryOptions(newOptions);
				}
				break;
		}
	};

	return (
		<Autocomplete
			type="search"
			multiple
			placeholder="Search..."
			defaultValue={defaultClauseOptions}
			inputValue={searchKeyword}
			options={searchQueryOptions}
			getOptionLabel={(option) => option.id}
			renderOption={(props, option) => (
				<SearchQueryClauseOptionItem key={option.id} props={props} option={option} />
			)}
			renderTags={(options, getTagProps) =>
				options.map((option, index) => (
					<SearchQueryClauseChip
						key={option.id}
						option={option}
						deselectOption={(event) => getTagProps({ index }).onClick(event)}
					/>
				))
			}
			groupBy={getSearchQueryOptionGroup}
			noOptionsText={
				<Typography textColor="neutral.softDisabledColor">Type something to search</Typography>
			}
			isOptionEqualToValue={(lhs, rhs) => lhs.id === rhs.id}
			loading={searchQueryOptionsIsLoading}
			loadingText="Loading options..."
			endDecorator={
				<IconButton onClick={performSearch}>
					<SearchIcon />
				</IconButton>
			}
			filterOptions={(options) => options}
			filterSelectedOptions
			clearOnBlur={false}
			onInputChange={(_event, option, reason) => handleSearchKeywordChange(option, reason)}
			onFocus={handleSearchKeywordFocus}
			onChange={handleSelectedSearchQueryOptionsChange}
			onKeyDown={(event) => {
				if (event.key === 'Enter') {
					event.defaultMuiPrevented = true;
					performSearch();
				}
			}}
			className="w-full"
		/>
	);
}

export function makeSearchQueryOption<
	Field extends QuestionSelectableField = QuestionSelectableField,
>(
	field: Field,
	value: QuestionQueryClauseOption<Field>['value'],
	clause: QuestionQueryClauseOption<Field>['clause']
): QuestionQueryClauseOption<Field> {
	return { id: getSearchQueryOptionId(field, value), field, value, clause };
}

function getSearchQueryOptionId<Field extends QuestionSelectableField = QuestionSelectableField>(
	field: Field,
	value: QuestionQueryClauseOption<Field>['value']
): QuestionQueryClauseOption<Field>['id'] {
	return `${field}:${value}`;
}

function getSearchQueryOptionText(option: QuestionQueryClauseOption) {
	const fieldNameDisplayText = selectableQuestionFieldsText[option.field];
	switch (option.field) {
		case 'title':
		case 'content':
		case 'description':
			return `${fieldNameDisplayText} contains "${option.value}"`;
		case 'contentType':
			return `${fieldNameDisplayText} is ${option.value}`;
		case 'source':
		case 'plainTags':
		case 'treeTags':
			return option.value;
	}
}
function getSearchQueryOptionGroup(option: QuestionQueryClauseOption) {
	if (['title', 'content', 'description'].includes(option.field)) {
		return 'Content';
	}
	return selectableQuestionFieldsText[option.field];
}

// TODO: Add autocomplete group
async function getQueryClauseOptions(
	selectedOptions: SearchQueryClauseSelection,
	keyword: string,
	dispatch: CourseSearchResultsPageDispatch
): Promise<QuestionQueryClauseOption[]> {
	keyword = keyword.trim();
	const newOptions = [...selectedOptions.values()];
	if (!keyword) {
		return newOptions;
	}
	// Title
	const titleClause = makeSearchQueryOption('title', keyword, { title: { contains: keyword } });
	if (!selectedOptions.has(titleClause.id)) {
		newOptions.push(titleClause);
	}
	// Content
	const contentClause = makeSearchQueryOption('content', keyword, {
		content: { contains: keyword },
	});
	if (!selectedOptions.has(contentClause.id)) {
		newOptions.push(contentClause);
	}
	// Description
	const descriptionClause = makeSearchQueryOption('description', keyword, {
		description: { contains: keyword },
	});
	if (!selectedOptions.has(descriptionClause.id)) {
		newOptions.push(descriptionClause);
	}
	// Source type
	for (const questionSourceType of questionSourceTypes) {
		const displayName = questionSourceTypeDisplayName.get(questionSourceType)!;
		if (!displayName.toLowerCase().includes(keyword.toLowerCase())) continue;
		const sourceClause = makeSearchQueryOption(
			'source',
			questionSourceTypeDisplayName.get(questionSourceType)!,
			{ source: { is: questionSourceType } }
		);
		if (!selectedOptions.has(sourceClause.id)) {
			newOptions.push(sourceClause);
		}
	}
	// Tags
	const { plainTags: candidatePlainTags, treeTags: candidateTreeTags } = await dispatch(
		getTags({ contains: keyword })
	).unwrap();
	// Plain tags
	for (const candidatePlainTag of candidatePlainTags) {
		const plainTagClause = makeSearchQueryOption('plainTags', candidatePlainTag, {
			plainTags: { has: candidatePlainTag },
		});
		if (!selectedOptions.has(plainTagClause.id)) {
			newOptions.push(plainTagClause);
		}
	}
	// Tree tags
	for (const candidateTreeTag of candidateTreeTags) {
		const treeTagClause = makeSearchQueryOption('treeTags', candidateTreeTag.name, {
			treeTags: { contains: candidateTreeTag.id },
		});
		if (!selectedOptions.has(treeTagClause.id)) {
			newOptions.push(treeTagClause);
		}
	}
	return newOptions;
}

type SearchQueryClauseChipProps = {
	option: QuestionQueryClauseOption;
	deselectOption(event: MouseEvent<HTMLButtonElement>): void;
};

const searchQueryClauseChipIcon: Partial<Record<QuestionSelectableField, ReactNode>> = {
	plainTags: <SellIcon fontSize="inherit" />,
	treeTags: <AccountTreeIcon fontSize="inherit" />,
};

function SearchQueryClauseChip({
	option: { field, value },
	deselectOption,
}: SearchQueryClauseChipProps) {
	const tagIcon = searchQueryClauseChipIcon[field];
	return (
		<Chip startDecorator={tagIcon} endDecorator={<ChipDelete onClick={deselectOption} />}>
			{tagIcon ? value : `${selectableQuestionFieldsText[field]}: ${value}`}
		</Chip>
	);
}

type SearchQueryClauseOptionItemProps = {
	props: Omit<HTMLAttributes<HTMLLIElement>, 'color'>;
	option: QuestionQueryClauseOption;
};

const searchQueryClauseOptionIcon: Partial<Record<QuestionSelectableField, ReactNode>> = {
	source: <CloudUploadIcon fontSize="inherit" />,
	plainTags: <SellIcon fontSize="inherit" />,
	treeTags: <AccountTreeIcon fontSize="inherit" />,
};

function SearchQueryClauseOptionItem({ props, option }: SearchQueryClauseOptionItemProps) {
	const icon = searchQueryClauseOptionIcon[option.field];
	return (
		<ListItem
			endAction={<ArrowUpwardIcon fontSize="inherit" />}
			{...props}
			key={option.id}
			className="px-3"
		>
			<ListItemButton>
				<div className="flex items-center justify-between gap-2">
					{icon ?? <ManageSearchIcon fontSize="small" />}
					{getSearchQueryOptionText(option)}
				</div>
			</ListItemButton>
		</ListItem>
	);
}

export function getBasicSearchParamString(
	keyword: string,
	clauseOptions: QuestionQueryClauseOption[]
) {
	let url = 'search';
	const searchParams: string[] = [];
	if (keyword) {
		searchParams.push(`keyword=${encodeURIComponent(keyword)}`);
	}
	if (clauseOptions.length > 0) {
		// TODO: send only clauses and no auxiliary data
		searchParams.push(`query=${encodeURIComponent(JSON.stringify(clauseOptions))}`);
	}
	const searchParamString = searchParams.join('&');
	if (searchParamString) {
		url += `?${searchParamString}`;
	}
	return url;
}
