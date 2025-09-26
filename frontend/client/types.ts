import type { Dispatch, SetStateAction } from 'react';

export type ReactSetter<T> = Dispatch<SetStateAction<T>> | ((value: T) => void);
