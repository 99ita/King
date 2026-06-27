import { useState } from 'react';
import { CheckCircle2, Clock, Gavel, Lock, Moon, PenLine, RotateCcw, Sun, Trophy } from 'lucide-react';
import { CONTRACTS } from '../constants';
import type { ContractId, ContractResult, GameState } from '../types';
import { ContractModal } from './ContractModal';

interface ScoreboardProps {
  state: GameState;
  totals: [number, number, number, number];
  leaderIndex: number;
  lastIndex: number;
  onSubmit: (result: ContractResult) => void;
  onReset: () => void;
  onToggleDark: () => void;
}

function scoreCell(score: number) {
  if (score === 0) return <span className="text-slate-400">0</span>;
  if (score < 0)
    return <span className="text-red-500 dark:text-red-400 font-semibold">{score}</span>;
  return <span className="text-green-600 dark:text-green-400 font-semibold">+{score}</span>;
}

export function Scoreboard({
  state,
  totals,
  leaderIndex,
  lastIndex,
  onSubmit,
  onReset,
  onToggleDark,
}: ScoreboardProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const { players, results, activeContractIndex, gamePhase, darkMode, variant } = state;

  const activeContract = CONTRACTS[activeContractIndex];
  const positiveContracts = CONTRACTS.filter((c) => c.phase === 'positive');
  const negativeContracts = CONTRACTS.filter((c) => c.phase === 'negative');
  const beneficiaryId = activeContract && activeContract.phase === 'positive'
    ? positiveContracts.indexOf(activeContract) % 4
    : 0;

  const getResultFor = (contractId: ContractId) =>
    results.find((r) => r.contractId === contractId);

  const openModal = () => {
    if (gamePhase === 'playing') setModalOpen(true);
  };

  const handleSubmit = (result: ContractResult) => {
    setModalOpen(false);
    onSubmit(result);
  };

  const renderContractRows = (contracts: typeof CONTRACTS) =>
    contracts.map((contract) => {
      const globalIdx = CONTRACTS.indexOf(contract);
      const result = getResultFor(contract.id);
      const isActive = globalIdx === activeContractIndex && gamePhase === 'playing';
      const isCompleted = !!result;
      const isLocked = !isCompleted && !isActive;

      return (
        <tr
          key={contract.id}
          className={`border-b border-slate-100 dark:border-slate-700 transition-colors ${
            isActive ? 'bg-indigo-50 dark:bg-indigo-900/20' : ''
          } ${isCompleted ? 'bg-slate-50/50 dark:bg-slate-800/30' : ''}`}
        >
          <td className="px-1 md:px-3 py-3">
            <div className="flex items-center gap-2">
              {isCompleted && (
                <CheckCircle2 size={14} className="text-green-500 shrink-0" />
              )}
              {isActive && (
                <Clock size={14} className="text-indigo-500 shrink-0 animate-pulse" />
              )}
              {isLocked && (
                <Lock size={14} className="text-slate-300 dark:text-slate-600 shrink-0" />
              )}
              <div>
                <span
                  className={`text-sm font-medium ${
                    isLocked
                      ? 'text-slate-400 dark:text-slate-500'
                      : 'text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {contract.label}
                </span>
                {variant === 'auction' && contract.phase === 'positive' && !isLocked && (() => {
                  const pIdx = positiveContracts.indexOf(contract);
                  const bId = pIdx % 4;
                  return (
                    <div className="flex items-center gap-1 mt-0.5">
                      <Gavel size={10} className="text-amber-500" />
                      <span className="text-[10px] text-amber-600 dark:text-amber-400">{players[bId]}</span>
                    </div>
                  );
                })()}
              </div>
            </div>
          </td>

          {players.map((_, pi) => (
            <td key={pi} className="px-1 md:px-3 py-3 text-center text-sm">
              {isCompleted ? (
                scoreCell(result.scores[pi])
              ) : isActive ? (
                <span className="text-slate-300 dark:text-slate-600">—</span>
              ) : (
                <span className="text-slate-200 dark:text-slate-700">·</span>
              )}
            </td>
          ))}

          <td className="px-1 md:px-3 py-3 text-center">
            {isActive && (
              <button
                onClick={openModal}
                className="inline-flex items-center justify-center gap-1 px-2 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition active:scale-95 shadow-sm"
                aria-label="Inserir"
              >
                <PenLine size={12} className="shrink-0" />
                <span className="hidden sm:inline">Inserir</span>
              </button>
            )}
          </td>
        </tr>
      );
    });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-blue-50 dark:from-slate-900 dark:to-slate-800">
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 shadow">
              <Trophy size={22} className="text-yellow-300" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100 leading-none">
                King
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {gamePhase === 'finished' ? 'Jogo terminado!' : `Ronda ${activeContractIndex + 1} de ${CONTRACTS.length}`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onToggleDark}
              className="p-2 rounded-full bg-white dark:bg-slate-700 shadow text-slate-600 dark:text-slate-300 hover:scale-110 transition-transform"
              aria-label="Toggle dark mode"
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              onClick={onReset}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white dark:bg-slate-700 shadow text-slate-600 dark:text-slate-300 hover:text-red-500 dark:hover:text-red-400 text-sm font-medium transition-colors"
            >
              <RotateCcw size={15} />
              Reset
            </button>
          </div>
        </div>

        {/* Finished banner */}
        {gamePhase === 'finished' && (
          <div className="mb-4 p-4 rounded-2xl bg-gradient-to-r from-yellow-400 to-orange-400 text-white shadow-lg flex items-center gap-3">
            <Trophy size={28} className="shrink-0" />
            <div>
              <p className="font-bold text-lg">Fim de jogo!</p>
              <p className="text-sm text-white/80">
                Vencedor: <strong>{players[leaderIndex]}</strong> com{' '}
                <strong>{totals[leaderIndex]} pts</strong>
              </p>
            </div>
          </div>
        )}

        {/* Scoreboard Table */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-slate-100 dark:border-slate-700">
                  <th className="px-1 md:px-3 py-4 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide w-28 md:w-44">
                    Ronda
                  </th>
                  {players.map((p, i) => (
                    <th key={i} className="px-1 md:px-3 py-4 text-center">
                      <div className="flex flex-col items-center gap-1">
                        <span
                          className={`text-sm font-bold truncate max-w-[90px] ${
                            i === leaderIndex && results.length > 0
                              ? 'text-green-600 dark:text-green-400'
                              : i === lastIndex && results.length > 0 && leaderIndex !== lastIndex
                              ? 'text-red-500 dark:text-red-400'
                              : 'text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {p}
                        </span>
                        {results.length > 0 && i === leaderIndex && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300">
                            🥇 1º
                          </span>
                        )}
                        {results.length > 0 && i === lastIndex && leaderIndex !== lastIndex && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300">
                            último
                          </span>
                        )}
                      </div>
                    </th>
                  ))}
                  <th className="px-1 py-4 w-8 md:w-24" />
                </tr>
              </thead>

              <tbody>
                {/* Negative phase header */}
                <tr className="bg-red-50 dark:bg-red-900/10">
                  <td
                    colSpan={players.length + 2}
                    className="px-3 py-2 text-xs font-bold text-red-500 dark:text-red-400 uppercase tracking-widest"
                  >
                    ⬇ Fase Negativa
                  </td>
                </tr>
                {renderContractRows(negativeContracts)}

                {/* Positive phase header */}
                <tr className="bg-green-50 dark:bg-green-900/10">
                  <td
                    colSpan={players.length + 2}
                    className="px-3 py-2 text-xs font-bold text-green-600 dark:text-green-400 uppercase tracking-widest"
                  >
                    ⬆ Fase Positiva
                  </td>
                </tr>
                {renderContractRows(positiveContracts)}

                {/* Total row */}
                <tr className="border-t-2 border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700/50">
                  <td className="px-1 md:px-3 py-4 text-sm font-bold text-slate-700 dark:text-slate-200">
                    TOTAL
                  </td>
                  {totals.map((t, i) => (
                    <td key={i} className="px-1 md:px-3 py-4 text-center">
                      <span
                        className={`text-base font-extrabold ${
                          i === leaderIndex && results.length > 0
                            ? 'text-green-600 dark:text-green-400'
                            : i === lastIndex && results.length > 0 && leaderIndex !== lastIndex
                            ? 'text-red-500 dark:text-red-400'
                            : 'text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {t > 0 ? `+${t}` : t}
                      </span>
                    </td>
                  ))}
                  <td />
                </tr>
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Modal */}
      {modalOpen && activeContract && (
        <ContractModal
          contractId={activeContract.id}
          players={players}
          onSubmit={handleSubmit}
          onClose={() => setModalOpen(false)}
          variant={variant}
          beneficiaryId={beneficiaryId}
        />
      )}
    </div>
  );
}
