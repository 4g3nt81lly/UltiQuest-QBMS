import type { ReactSetter } from '@client/types';
import { Button, Modal, ModalClose, Typography } from '@mui/joy';

export type ConfirmModalProps = {
	title?: string;
	message?: string;
	isOpen: boolean;
	setModalOpen: ReactSetter<boolean>;
	action: () => void;
};

export default function ConfirmModal(props: ConfirmModalProps) {
	const { title = 'Confirm', message = 'Are you sure?', isOpen, setModalOpen, action } = props;

	const closeModal = (confirmed: boolean, close: boolean = true) => {
		if (close) setModalOpen(false);
		if (confirmed) action();
	};

	return (
		<Modal
			className="flex items-center justify-center"
			open={isOpen}
			onClose={(_event, reason) => closeModal(false, reason === 'closeClick')}
		>
			<div className="relative flex h-fit max-w-[320px] flex-col gap-3 rounded-2xl bg-white px-7 pt-5 pb-7">
				<ModalClose variant="plain" className="mt-2 mr-2" />
				<div className="flex flex-col gap-2">
					<Typography level="h3">{title}</Typography>
					<Typography textColor="text.tertiary" lineHeight={1.3}>
						{message}
					</Typography>
				</div>
				<div className="flex justify-between">
					<Button variant="plain" color="neutral" onClick={() => closeModal(false)}>
						No
					</Button>
					<Button onClick={() => closeModal(true)}>Yes</Button>
				</div>
			</div>
		</Modal>
	);
}
