import type { Nullable } from '@shared/types/utility';
import { createContext } from 'react';
import type TagTreeController from './TagTreeController';

export const TagTreeControllerContext = createContext<
	Nullable<{
		controller: TagTreeController;
	}>
>(null);
