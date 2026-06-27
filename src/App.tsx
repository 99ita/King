import { useGameState } from './hooks/useGameState';
import { Setup } from './components/Setup';
import { Scoreboard } from './components/Scoreboard';

function App() {
  const {
    state,
    totals,
    leaderIndex,
    lastIndex,
    startGame,
    submitContract,
    reset,
    toggleDark,
  } = useGameState();

  if (state.gamePhase === 'setup') {
    return (
      <Setup
        onStart={startGame}
        darkMode={state.darkMode}
        onToggleDark={toggleDark}
      />
    );
  }

  return (
    <Scoreboard
      state={state}
      totals={totals}
      leaderIndex={leaderIndex}
      lastIndex={lastIndex}
      onSubmit={submitContract}
      onReset={reset}
      onToggleDark={toggleDark}
    />
  );
}

export default App;
