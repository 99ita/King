import { useCallback, useEffect, useReducer } from 'react';
import { CONTRACTS, STORAGE_KEY } from '../constants';
import type { ContractResult, GameState, GameVariant } from '../types';

const initialState: GameState = {
  gamePhase: 'setup',
  players: ['', '', '', ''],
  results: [],
  activeContractIndex: 0,
  darkMode: window.matchMedia('(prefers-color-scheme: dark)').matches,
  variant: 'classic',
};

type Action =
  | { type: 'START_GAME'; players: [string, string, string, string]; variant: GameVariant }
  | { type: 'SUBMIT_CONTRACT'; result: ContractResult }
  | { type: 'RESET' }
  | { type: 'TOGGLE_DARK' }
  | { type: 'LOAD'; state: GameState };

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'START_GAME':
      return {
        ...state,
        gamePhase: 'playing',
        players: action.players,
        results: [],
        activeContractIndex: 0,
        variant: action.variant,
      };
    case 'SUBMIT_CONTRACT': {
      const results = [...state.results, action.result];
      const nextIndex = state.activeContractIndex + 1;
      const finished = nextIndex >= CONTRACTS.length;
      return {
        ...state,
        results,
        activeContractIndex: finished ? nextIndex : nextIndex,
        gamePhase: finished ? 'finished' : 'playing',
      };
    }
    case 'RESET':
      return { ...initialState, darkMode: state.darkMode };
    case 'TOGGLE_DARK':
      return { ...state, darkMode: !state.darkMode };
    case 'LOAD':
      return action.state;
    default:
      return state;
  }
}

function loadFromStorage(): GameState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as GameState;
  } catch {
    return null;
  }
}

export function useGameState() {
  const saved = loadFromStorage();
  const [state, dispatch] = useReducer(reducer, saved ?? initialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // quota exceeded — ignore
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.darkMode]);

  const startGame = useCallback((players: [string, string, string, string], variant: GameVariant) => {
    dispatch({ type: 'START_GAME', players, variant });
  }, []);

  const submitContract = useCallback((result: ContractResult) => {
    dispatch({ type: 'SUBMIT_CONTRACT', result });
  }, []);

  const reset = useCallback(() => {
    dispatch({ type: 'RESET' });
  }, []);

  const toggleDark = useCallback(() => {
    dispatch({ type: 'TOGGLE_DARK' });
  }, []);

  const totals: [number, number, number, number] = [0, 0, 0, 0];
  for (const r of state.results) {
    totals[0] += r.scores[0];
    totals[1] += r.scores[1];
    totals[2] += r.scores[2];
    totals[3] += r.scores[3];
  }

  const leaderIndex = totals.indexOf(Math.max(...totals)) as 0 | 1 | 2 | 3;
  const lastIndex = totals.indexOf(Math.min(...totals)) as 0 | 1 | 2 | 3;

  return {
    state,
    totals,
    leaderIndex,
    lastIndex,
    startGame,
    submitContract,
    reset,
    toggleDark,
  };
}
