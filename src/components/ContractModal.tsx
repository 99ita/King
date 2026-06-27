import { useEffect, useState } from 'react';
import { AlertCircle, ChevronRight, Gavel, X } from 'lucide-react';
import { CONTRACTS } from '../constants';
import type { AuctionInfo, AuctionType, ContractId, ContractResult, GameVariant } from '../types';

interface ContractModalProps {
  contractId: ContractId;
  players: [string, string, string, string];
  onSubmit: (result: ContractResult) => void;
  onClose: () => void;
  variant: GameVariant;
  beneficiaryId: number;
}

type InputValues = [string, string, string, string];

function emptyInputs(): InputValues {
  return ['', '', '', ''];
}

function calcAuctionScores(
  vasas: number[],
  auction: AuctionInfo
): [number, number, number, number] {
  const scores: [number, number, number, number] = [0, 0, 0, 0];
  const { hadAuction, winnerId, auctionType, vasasPromised, beneficiaryId } = auction;

  if (auctionType === 'positive') {
    vasas.forEach((v, i) => {
      if (!hadAuction || winnerId === null) {
        scores[i] = v * 25;
      } else if (i === beneficiaryId) {
        scores[i] = (v + vasasPromised) * 25;
      } else if (i === winnerId) {
        scores[i] = (v - vasasPromised) * 25;
      } else {
        scores[i] = v * 25;
      }
    });
  } else {
    vasas.forEach((v, i) => {
      const base = 325 - v * 75;
      if (!hadAuction || winnerId === null) {
        scores[i] = base;
      } else if (i === winnerId) {
        scores[i] = base - vasasPromised * 75;
      } else if (i === beneficiaryId && beneficiaryId !== winnerId) {
        scores[i] = base + vasasPromised * 75;
      } else {
        scores[i] = base;
      }
    });
  }
  return scores;
}

export function ContractModal({ contractId, players, onSubmit, onClose, variant, beneficiaryId }: ContractModalProps) {
  const contract = CONTRACTS.find((c) => c.id === contractId)!;
  const isPositive = contract.phase === 'positive';
  const isAuctionVariant = variant === 'auction' && isPositive;

  const [step, setStep] = useState<1 | 2 | 3>(isAuctionVariant ? 1 : 3);
  const [hadAuction, setHadAuction] = useState<boolean | null>(null);
  const [auctionWinnerId, setAuctionWinnerId] = useState<number | null>(null);
  const [auctionType, setAuctionType] = useState<AuctionType>('positive');
  const [vasasPromised, setVasasPromised] = useState('');

  const [values, setValues] = useState<InputValues>(emptyInputs());
  const [reiCopasOwner, setReiCopasOwner] = useState<number | null>(null);
  const [lastTwo, setLastTwo] = useState<[number | null, number | null]>([null, null]);
  const [error, setError] = useState('');

  useEffect(() => {
    setStep(isAuctionVariant ? 1 : 3);
    setHadAuction(null);
    setAuctionWinnerId(null);
    setAuctionType('positive');
    setVasasPromised('');
    setValues(emptyInputs());
    setReiCopasOwner(null);
    setLastTwo([null, null]);
    setError('');
  }, [contractId]);

  const updateValue = (i: number, v: string) => {
    const next = [...values] as InputValues;
    next[i] = v;
    setValues(next);
  };

  const validate = (): { valid: boolean; scores?: [number, number, number, number] } => {
    if (contractId === 'reiCopas') {
      if (reiCopasOwner === null) {
        return { valid: false };
      }
      const scores: [number, number, number, number] = [0, 0, 0, 0];
      scores[reiCopasOwner] = -160;
      return { valid: true, scores };
    }

    if (contractId === 'ultimasVasas') {
      if (lastTwo[0] === null || lastTwo[1] === null) {
        return { valid: false };
      }
      const scores: [number, number, number, number] = [0, 0, 0, 0];
      scores[lastTwo[0]] += -90;
      scores[lastTwo[1]] += -90;
      return { valid: true, scores };
    }

    const nums = values.map((v) => {
      const n = parseInt(v, 10);
      return isNaN(n) ? 0 : n;
    });

    const sum = nums.reduce((a, b) => a + b, 0);
    if (sum !== contract.unitCount) {
      setError(`A soma deve ser exatamente ${contract.unitCount} (atual: ${sum}).`);
      return { valid: false };
    }

    const scores = nums.map((n) => n * contract.pointsPerUnit) as [number, number, number, number];
    return { valid: true, scores };
  };

  const handleSubmitAuction = () => {
    setError('');
    const nums = values.map((v) => { const n = parseInt(v, 10); return isNaN(n) ? 0 : n; });
    const sum = nums.reduce((a, b) => a + b, 0);
    if (sum !== 13) {
      setError(`A soma das vasas deve ser 13 (atual: ${sum}).`);
      return;
    }
    const auctionInfo: AuctionInfo = {
      hadAuction: hadAuction === true,
      winnerId: hadAuction ? auctionWinnerId : null,
      auctionType,
      vasasPromised: parseInt(vasasPromised) || 0,
      beneficiaryId,
    };
    const scores = calcAuctionScores(nums, auctionInfo);
    onSubmit({ contractId, scores, auction: auctionInfo });
  };

  const handleSubmit = () => {
    setError('');
    if (isAuctionVariant) {
      handleSubmitAuction();
      return;
    }
    const result = validate();
    if (!result.valid) {
      if (!error) setError('Verifica os valores introduzidos.');
      return;
    }
    onSubmit({ contractId, scores: result.scores! });
  };

  const renderStep1 = () => (
    <div className="space-y-4">
      <div>
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-1">
          Beneficiário (Dono da Festa)
        </p>
        <div className="px-3 py-2.5 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 text-amber-800 dark:text-amber-300 font-bold text-sm">
          {players[beneficiaryId]}
        </div>
      </div>
      <div>
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-3">
          Houve leilão?
        </p>
        <div className="grid grid-cols-2 gap-3">
          {[{ val: false, label: 'Não', sub: 'Beneficiário joga' }, { val: true, label: 'Sim', sub: 'Outro jogador ganhou' }].map(({ val, label, sub }) => (
            <button
              key={String(val)}
              type="button"
              onClick={() => setHadAuction(val)}
              className={`p-3 rounded-xl border-2 text-left transition-all ${
                hadAuction === val
                  ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/30'
                  : 'border-slate-200 dark:border-slate-600 hover:border-slate-300'
              }`}
            >
              <p className={`font-bold text-sm ${hadAuction === val ? 'text-amber-700 dark:text-amber-300' : 'text-slate-600 dark:text-slate-300'}`}>{label}</p>
              <p className="text-[11px] text-slate-400 mt-0.5">{sub}</p>
            </button>
          ))}
        </div>
      </div>
      {hadAuction === false && (
        <div>
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-2">Tipo de jogo</p>
          <div className="grid grid-cols-2 gap-3">
            {([['positive', 'Positivos', 'Fazer vasas'] , ['nulls', 'Nulos', 'Não fazer vasas']] as const).map(([val, label, sub]) => (
              <button
                key={val}
                type="button"
                onClick={() => setAuctionType(val)}
                className={`p-3 rounded-xl border-2 text-left transition-all ${
                  auctionType === val
                    ? 'border-green-500 bg-green-50 dark:bg-green-900/30'
                    : 'border-slate-200 dark:border-slate-600 hover:border-slate-300'
                }`}
              >
                <p className={`font-bold text-sm ${auctionType === val ? 'text-green-700 dark:text-green-300' : 'text-slate-600 dark:text-slate-300'}`}>{label}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">{sub}</p>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => { setError(''); setStep(3); }}
            className="w-full mt-3 py-2.5 rounded-xl font-bold text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 flex items-center justify-center gap-2 transition active:scale-95"
          >
            Registar vasas feitas <ChevronRight size={16} />
          </button>
        </div>
      )}
      {hadAuction === true && (
        <button
          type="button"
          onClick={() => { setError(''); setStep(2); }}
          className="w-full py-2.5 rounded-xl font-bold text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 flex items-center justify-center gap-2 transition active:scale-95"
        >
          Configurar leilão <ChevronRight size={16} />
        </button>
      )}
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-4">
      <div>
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-2">
          Quem ganhou o leilão?
        </p>
        <div className="space-y-2">
          {players.map((p, i) => (
            <label
              key={i}
              className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                auctionWinnerId === i
                  ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20'
                  : 'border-slate-200 dark:border-slate-600 hover:border-slate-300'
              }`}
            >
              <input
                type="radio"
                name="auctionWinner"
                checked={auctionWinnerId === i}
                onChange={() => setAuctionWinnerId(i)}
                className="accent-amber-500"
              />
              <span className="font-medium text-slate-700 dark:text-slate-200 text-sm">{p}</span>
              {i === beneficiaryId && (
                <span className="ml-auto text-[10px] text-amber-600 dark:text-amber-400 font-bold bg-amber-100 dark:bg-amber-900/40 px-1.5 py-0.5 rounded-full">beneficiário</span>
              )}
            </label>
          ))}
        </div>
      </div>
      <div>
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-2">
          Tipo de jogo
        </p>
        <div className="grid grid-cols-2 gap-3">
          {([['positive', 'Positivos', 'Fazer vasas'], ['nulls', 'Nulos', 'Não fazer vasas']] as const).map(([val, label, sub]) => (
            <button
              key={val}
              type="button"
              onClick={() => setAuctionType(val)}
              className={`p-3 rounded-xl border-2 text-left transition-all ${
                auctionType === val
                  ? 'border-green-500 bg-green-50 dark:bg-green-900/30'
                  : 'border-slate-200 dark:border-slate-600 hover:border-slate-300'
              }`}
            >
              <p className={`font-bold text-sm ${auctionType === val ? 'text-green-700 dark:text-green-300' : 'text-slate-600 dark:text-slate-300'}`}>{label}</p>
              <p className="text-[11px] text-slate-400 mt-0.5">{sub}</p>
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-1">
          Vasas prometidas (oferecidas)
        </p>
        <input
          type="number"
          min={1}
          max={8}
          value={vasasPromised}
          onChange={(e) => setVasasPromised(e.target.value)}
          placeholder="ex: 3"
          className="w-full px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-slate-100 text-center focus:outline-none focus:ring-2 focus:ring-amber-400 transition"
        />
      </div>
      <button
        type="button"
        onClick={() => {
          if (auctionWinnerId === null) { setError('Seleciona quem ganhou o leilão.'); return; }
          if (!vasasPromised || parseInt(vasasPromised) < 1) { setError('Indica o número de vasas prometidas.'); return; }
          setError('');
          setStep(3);
        }}
        className="w-full py-2.5 rounded-xl font-bold text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 flex items-center justify-center gap-2 transition active:scale-95"
      >
        Registar vasas feitas <ChevronRight size={16} />
      </button>
    </div>
  );

  const renderVasasInput = () => (
    <div className="space-y-3">
      {isAuctionVariant && (
        <div className="text-xs bg-slate-50 dark:bg-slate-700/50 rounded-lg px-3 py-2 text-slate-500 dark:text-slate-400 space-y-0.5">
          <p>Beneficiário: <strong className="text-amber-600 dark:text-amber-400">{players[beneficiaryId]}</strong></p>
          <p>Tipo: <strong className={auctionType === 'nulls' ? 'text-red-500' : 'text-green-600'}>{auctionType === 'nulls' ? 'Nulos (−75 pts/vasa)' : 'Positivos (+25 pts/vasa)'}</strong></p>
          {hadAuction && auctionWinnerId !== null && (
            <p>Vencedor leilão: <strong>{players[auctionWinnerId]}</strong> — {vasasPromised} vasas prometidas</p>
          )}
        </div>
      )}
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">
        Vasas feitas por cada jogador (total: 13)
      </p>
      {players.map((p, i) => (
        <div key={i} className="flex items-center gap-3">
          <span className="w-28 text-sm font-medium text-slate-600 dark:text-slate-300 truncate">{p}</span>
          <input
            type="number"
            min={0}
            max={13}
            value={values[i]}
            onChange={(e) => updateValue(i, e.target.value)}
            placeholder="0"
            className="w-20 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-slate-100 text-center focus:outline-none focus:ring-2 focus:ring-indigo-400 transition"
          />
          {values[i] !== '' && !isNaN(parseInt(values[i])) && isAuctionVariant && (
            <span className="text-xs text-slate-400 dark:text-slate-500">
              {(() => {
                const v = parseInt(values[i]);
                const promised = parseInt(vasasPromised) || 0;
                const base = auctionType === 'nulls' ? 325 - v * 75 : v * 25;
                let pts = base;
                if (hadAuction && auctionWinnerId !== null) {
                  if (auctionType === 'positive') {
                    if (i === beneficiaryId) pts = (v + promised) * 25;
                    else if (i === auctionWinnerId) pts = (v - promised) * 25;
                  } else {
                    if (i === auctionWinnerId) pts = base - promised * 75;
                    else if (i === beneficiaryId && i !== auctionWinnerId) pts = base + promised * 75;
                  }
                }
                return pts >= 0 ? `+${pts}` : `${pts}`;
              })()}
            </span>
          )}
          {values[i] !== '' && !isNaN(parseInt(values[i])) && !isAuctionVariant && (
            <span className={`text-sm font-bold ${contract.pointsPerUnit < 0 ? 'text-red-500' : 'text-green-500'}`}>
              {contract.pointsPerUnit > 0 ? '+' : ''}{parseInt(values[i]) * contract.pointsPerUnit}
            </span>
          )}
        </div>
      ))}
      <div className="text-xs text-slate-400 dark:text-slate-500 pt-1">
        Soma atual: <strong>{values.reduce((a, v) => a + (parseInt(v) || 0), 0)}</strong> / 13
      </div>
    </div>
  );

  const renderInputs = () => {
    if (contractId === 'reiCopas') {
      return (
        <div className="space-y-3">
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-2">
            Quem levou o Rei de Copas? (−160 pts)
          </p>
          {players.map((p, i) => (
            <label
              key={i}
              className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                reiCopasOwner === i
                  ? 'border-red-500 bg-red-50 dark:bg-red-900/20'
                  : 'border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500'
              }`}
            >
              <input type="radio" name="reiCopas" checked={reiCopasOwner === i} onChange={() => setReiCopasOwner(i)} className="accent-red-500" />
              <span className="font-medium text-slate-700 dark:text-slate-200">{p}</span>
              {reiCopasOwner === i && <span className="ml-auto text-red-500 font-bold text-sm">−160</span>}
            </label>
          ))}
        </div>
      );
    }
    if (contractId === 'ultimasVasas') {
      return (
        <div className="space-y-4">
          {(['Penúltima Vasa', 'Última Vasa'] as const).map((label, idx) => (
            <div key={idx}>
              <p className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-2">{label} (−90 pts)</p>
              <div className="grid grid-cols-2 gap-2">
                {players.map((p, i) => (
                  <label
                    key={i}
                    className={`flex items-center gap-2 p-2.5 rounded-lg border-2 cursor-pointer transition-all text-sm ${
                      lastTwo[idx] === i ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/20' : 'border-slate-200 dark:border-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`lastVasa-${idx}`}
                      checked={lastTwo[idx] === i}
                      onChange={() => { const next: [number | null, number | null] = [...lastTwo]; next[idx] = i; setLastTwo(next); }}
                      className="accent-orange-500"
                    />
                    <span className="text-slate-700 dark:text-slate-200">{p}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      );
    }
    if (isAuctionVariant) {
      if (step === 1) return renderStep1();
      if (step === 2) return renderStep2();
      return renderVasasInput();
    }
    return (
      <div className="space-y-3">
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">
          Total: <strong>{contract.unitCount}</strong> — cada unidade vale{' '}
          <strong className={contract.pointsPerUnit < 0 ? 'text-red-500' : 'text-green-500'}>
            {contract.pointsPerUnit > 0 ? '+' : ''}{contract.pointsPerUnit} pts
          </strong>
        </p>
        {players.map((p, i) => (
          <div key={i} className="flex items-center gap-3">
            <span className="w-28 text-sm font-medium text-slate-600 dark:text-slate-300 truncate">{p}</span>
            <input
              type="number"
              min={0}
              max={contract.unitCount}
              value={values[i]}
              onChange={(e) => updateValue(i, e.target.value)}
              placeholder="0"
              className="w-20 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-slate-100 text-center focus:outline-none focus:ring-2 focus:ring-indigo-400 transition"
            />
            {values[i] !== '' && !isNaN(parseInt(values[i])) && (
              <span className={`text-sm font-bold ${contract.pointsPerUnit < 0 ? 'text-red-500' : 'text-green-500'}`}>
                {contract.pointsPerUnit > 0 ? '+' : ''}{parseInt(values[i]) * contract.pointsPerUnit}
              </span>
            )}
          </div>
        ))}
        <div className="text-xs text-slate-400 dark:text-slate-500 pt-1">
          Soma atual: <strong>{values.reduce((a, v) => a + (parseInt(v) || 0), 0)}</strong> / {contract.unitCount}
        </div>
      </div>
    );
  };

  const showConfirmButton = !isAuctionVariant || step === 3;
  const stepLabel = isAuctionVariant
    ? step === 1 ? 'Passo 1 / 3 — Leilão' : step === 2 ? 'Passo 2 / 3 — Detalhes' : 'Passo 3 / 3 — Vasas'
    : isPositive ? 'Ronda Positiva' : 'Ronda Negativa';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md bg-white dark:bg-slate-800 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div
          className={`px-6 py-5 flex items-start justify-between shrink-0 ${
            isAuctionVariant
              ? 'bg-gradient-to-r from-amber-500 to-orange-500'
              : isPositive
              ? 'bg-gradient-to-r from-green-600 to-emerald-500'
              : 'bg-gradient-to-r from-red-600 to-rose-500'
          }`}
        >
          <div>
            <div className="flex items-center gap-2">
              {isAuctionVariant && <Gavel size={14} className="text-white/80" />}
              <p className="text-xs font-semibold uppercase tracking-widest text-white/80">{stepLabel}</p>
            </div>
            <h2 className="text-xl font-bold text-white mt-0.5">{contract.label}</h2>
            <p className="text-white/70 text-xs mt-1">{contract.description}</p>
          </div>
          <button onClick={onClose} className="text-white/70 hover:text-white transition mt-1" aria-label="Fechar">
            <X size={22} />
          </button>
        </div>

        <div className="px-6 py-6 overflow-y-auto">
          {renderInputs()}

          {error && (
            <div className="mt-4 flex items-center gap-2 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded-lg px-4 py-3 text-sm">
              <AlertCircle size={16} className="shrink-0" />
              {error}
            </div>
          )}

          {showConfirmButton && (
            <button
              onClick={handleSubmit}
              className={`w-full mt-5 py-3 rounded-xl font-bold text-white transition-all shadow-md hover:shadow-lg active:scale-95 ${
                isAuctionVariant
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600'
                  : isPositive
                  ? 'bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-700 hover:to-emerald-600'
                  : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700'
              }`}
            >
              Confirmar Pontuação
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
