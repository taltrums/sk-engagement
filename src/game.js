import { createContext, useContext } from 'react';

export const Game = createContext(null);
export const useGame = () => useContext(Game);
