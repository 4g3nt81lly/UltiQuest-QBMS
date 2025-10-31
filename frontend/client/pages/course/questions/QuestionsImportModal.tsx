import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import Check from '@mui/icons-material/Check';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import {
	Button,
	ButtonGroup,
	Checkbox,
	Chip,
	ChipDelete,
	FormControl,
	FormHelperText,
	IconButton,
	ListItemDecorator,
	Menu,
	MenuItem,
	Modal,
	ModalClose,
	Typography,
} from '@mui/joy';
import { QuestionSourceType, questionSourceTypeDisplayName } from '@shared/types/model/Question';
import type { Nullable } from '@shared/types/utility';
import apiController from '@shared/utils/APIController';
import { StatusCodes } from 'http-status-codes';
import { type ChangeEvent, type MouseEvent, useRef, useState } from 'react';

type QuestionImportModalProps = {
	courseId: string;
};

export default function QuestionsImportModal({ courseId }: QuestionImportModalProps) {
	const [selectedSourceType, setSelectedSourceType] = useState<QuestionSourceType>(
		QuestionSourceType.PRAIRIELEARN
	);
	const [importModalIsOpen, setImportModalOpen] = useState(false);
	const [selectedFile, setSelectedFile] = useState<Nullable<File>>(null);
	const [shouldTag, setShouldTag] = useState(false);
	const [isUploading, setIsUploading] = useState(false);
	const [uploadError, setUploadError] = useState<Nullable<string>>(null);
	const [sourceTypeMenuIsOpen, setSourceTypeMenuOpen] = useState(false);
	const menuAnchorRef = useRef(null);
	const fileInputRef = useRef<Nullable<HTMLInputElement>>(null);

	const handleModalClose = (_event: MouseEvent<HTMLButtonElement>, reason: string) => {
		// Close modal only if close button is clicked
		if (reason === 'closeClick' && !isUploading) {
			setImportModalOpen(false);
		}
	};

	const handleFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.item(0);
		setSelectedFile(file ?? null);
	};

	const handleDeselectFile = () => {
		setSelectedFile(null);
		if (fileInputRef.current) {
			fileInputRef.current.value = '';
		}
	};

	const handleUpload = async () => {
		if (!selectedFile) return;
		setIsUploading(true);
		const arrayBuffer = await selectedFile.arrayBuffer();
		try {
			await apiController.default.post(
				`/course/${courseId}/import?source=${selectedSourceType}&tag=${shouldTag}`,
				arrayBuffer,
				{ expectedStatusCodes: [StatusCodes.CREATED] }
			);
			// TODO: Update Redux instead of reloading the page
			return window.location.reload();
		} catch (error: any) {
			setUploadError(
				error?.message ?? 'An error occurred when uploading file, please try again later.'
			);
		}
		setIsUploading(false);
	};

	return (
		<>
			<Button onClick={() => setImportModalOpen(true)}>Import</Button>
			<Modal
				className="flex items-center justify-center"
				open={importModalIsOpen}
				onClose={handleModalClose}
			>
				<div className="relative flex h-fit w-[500px] flex-col rounded-2xl bg-white px-7 pt-5 pb-7">
					<ModalClose variant="plain" className="mt-2 mr-2" />
					<div className="flex flex-col gap-1">
						<Typography level="h3">Import Questions</Typography>
						<Typography textColor="text.tertiary">
							Select the source type and import questions via zip files.
						</Typography>
					</div>
					<ButtonGroup className="my-4">
						<Button
							component="label"
							startDecorator={<CloudUploadIcon />}
							onClick={() => setSourceTypeMenuOpen(false)}
						>
							Upload archive (.zip)
							<input
								type="file"
								accept="application/zip"
								onChange={handleFileInputChange}
								ref={fileInputRef}
								hidden
							/>
						</Button>
						<IconButton
							ref={menuAnchorRef}
							onClick={() => setSourceTypeMenuOpen((value) => !value)}
						>
							<ArrowDropDownIcon />
						</IconButton>
					</ButtonGroup>
					{selectedFile && (
						<Chip
							variant="soft"
							size="lg"
							endDecorator={<ChipDelete onDelete={handleDeselectFile} />}
							className="mb-5"
						>
							{selectedFile.name}
						</Chip>
					)}
					<hr className="mt-2 mb-5 w-full border-gray-300" />
					<FormControl className="mb-3">
						<Checkbox
							label="Tag the questions"
							checked={shouldTag}
							onChange={() => setShouldTag((value) => !value)}
						/>
						<FormHelperText>
							<Typography level="body-sm" textColor="text.tertiary">
								Invoke the AI tagger service to tag the imported questions.
							</Typography>
						</FormHelperText>
					</FormControl>
					{uploadError && (
						<Typography level="body-sm" color="danger">
							{uploadError}
						</Typography>
					)}
					<Button
						variant="solid"
						color="success"
						onClick={handleUpload}
						disabled={selectedFile === null || isUploading}
						className="mt-4"
					>
						{/* TODO: Spinner for uploading */}
						{isUploading ? 'Uploading...' : 'Upload'}
					</Button>
					<Menu
						open={sourceTypeMenuIsOpen}
						onClose={() => setSourceTypeMenuOpen(false)}
						anchorEl={menuAnchorRef.current}
						placement="bottom-end"
						className="z-[2000]"
					>
						{Object.entries(questionSourceTypeDisplayName).map(
							([sourceTypeKey, sourceTypeName]) => {
								const sourceType = Number(sourceTypeKey) as QuestionSourceType;
								const selected = selectedSourceType === sourceType;
								return (
									<MenuItem
										key={sourceTypeName}
										selected={selectedSourceType === sourceType}
										onClick={() => {
											setSelectedSourceType(sourceType);
											setSourceTypeMenuOpen(false);
										}}
										className="gap-0"
									>
										{selected && (
											<ListItemDecorator>
												<Check />
											</ListItemDecorator>
										)}
										{sourceType}
									</MenuItem>
								);
							}
						)}
					</Menu>
				</div>
			</Modal>
		</>
	);
}
