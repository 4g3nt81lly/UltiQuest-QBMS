import { useSelector } from 'react-redux';

export const useReduxSelector = <State, Key extends keyof State = keyof State>(
	key: Key
) => useSelector((state: State) => state[key] as State[Key]);
