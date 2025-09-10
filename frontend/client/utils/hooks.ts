import { useSelector } from 'react-redux';

export const useReduxSelector = <State>(key: keyof State) => useSelector((state: State) => state[key]);
