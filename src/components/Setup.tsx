import React, { useState } from 'react';
import { Crown, Gavel, Moon, Sun, Users } from 'lucide-react';
import type { GameVariant } from '../types';

interface SetupProps {
  onStart: (players: [string, string, string, string], variant: GameVariant) => void;
  darkMode: boolean;
  onToggleDark: () => void;
}

const defaultNames: [string, string, string, string] = ['', '', '', ''];

export function Setup({ onStart, darkMode, onToggleDark }: SetupProps) {
  const [names, setNames] = useState<[string, string, string, string]>(defaultNames);
  const [variant, setVariant] = useState<GameVariant>('classic');

  const updateName = (i: number, value: string) => {
    const next = [...names] as [string, string, string, string];
    next[i] = value;
    setNames(next);
  };

  const canStart = names.every((n) => n.trim().length > 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (canStart) {
      onStart(names.map((n) => n.trim()) as [string, string, string, string], variant);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 to-blue-50 dark:from-slate-900 dark:to-slate-800 p-3">
      <div className="w-full max-w-md">
        <div className="flex justify-end mb-2">
          <button
            onClick={onToggleDark}
            className="p-2 rounded-full bg-white dark:bg-slate-700 shadow text-slate-600 dark:text-slate-300 hover:scale-110 transition-transform"
            aria-label="Toggle dark mode"
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4 flex items-center gap-3">
            <Crown size={32} className="text-yellow-300 drop-shadow shrink-0" />
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight leading-none">King</h1>
              <p className="text-indigo-200 text-xs mt-0.5">Jogo de Cartas — Marcador</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="px-5 py-4 space-y-3">
            {/* Variant selector */}
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-2">
                Variante
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setVariant('classic')}
                  className={`flex items-center gap-2 p-2.5 rounded-xl border-2 transition-all ${
                    variant === 'classic'
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30'
                      : 'border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500'
                  }`}
                >
                  <Crown
                    size={18}
                    className={`shrink-0 ${variant === 'classic' ? 'text-indigo-500' : 'text-slate-400'}`}
                  />
                  <div className="text-left">
                    <p className={`text-sm font-bold leading-none ${variant === 'classic' ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'}`}>
                      Clássico
                    </p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">Positivas simples</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setVariant('auction')}
                  className={`flex items-center gap-2 p-2.5 rounded-xl border-2 transition-all ${
                    variant === 'auction'
                      ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/30'
                      : 'border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500'
                  }`}
                >
                  <Gavel
                    size={18}
                    className={`shrink-0 ${variant === 'auction' ? 'text-amber-500' : 'text-slate-400'}`}
                  />
                  <div className="text-left">
                    <p className={`text-sm font-bold leading-none ${variant === 'auction' ? 'text-amber-600 dark:text-amber-400' : 'text-slate-500 dark:text-slate-400'}`}>
                      Com Leilão
                    </p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">Festas com leilão</p>
                  </div>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Users size={15} className="text-indigo-500" />
              <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Nomes dos Jogadores
              </h2>
            </div>

            <div className="space-y-2">
              {names.map((name, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="text-xs font-medium text-slate-400 dark:text-slate-500 w-16 shrink-0">
                    Jogador {i + 1}
                  </span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => updateName(i, e.target.value)}
                    placeholder={`Nome ${i + 1}`}
                    maxLength={20}
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition text-sm"
                  />
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={!canStart}
              className="w-full py-2.5 rounded-xl font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg active:scale-95"
            >
              Iniciar Partida
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
