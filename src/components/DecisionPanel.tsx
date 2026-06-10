import React, { useState } from 'react';
import { Decision, DecisionCategory } from '../engine/types';
import { DECISIONS, DECISIONS_BY_CATEGORY } from '../engine/decisions';
import { useGameState } from '../hooks/useGameState';
import { useAI } from '../hooks/useAI';
import { useGameStore } from '../store/gameStore';

const CATEGORY_LABELS: Record<DecisionCategory, string> = {
  monetary: '💸 Monétaire',
  fiscal: '📊 Fiscal',
  rates: '📈 Taux',
  diplomacy: '🌍 Diplomatie',
  structural: '🔧 Structurel',
  military: '⚔️ Militaire',
};

const RISK_COLORS: Record<Decision['risk'], string> = {
  faible: 'text-green-400 border-green-700',
  modere: 'text-amber-400 border-amber-700',
  eleve: 'text-orange-400 border-orange-700',
  critique: 'text-red-400 border-red-700',
};

const RISK_LABELS: Record<Decision['risk'], string> = {
  faible: 'Faible',
  modere: 'Modéré',
  eleve: 'Élevé',
  critique: 'Critique',
};

export function DecisionPanel({ onApplied }: { onApplied?: () => void }) {
  const { playerCountry, applyDecision } = useGameState();
  const { reactToDecision, loading } = useAI();
  const usedDecisions = useGameStore(s => s.usedDecisions);
  const passWithoutAction = useGameStore(s => s.passWithoutAction);
  const cohabitation = useGameStore(s => s.cohabitation);
  const [selectedCategory, setSelectedCategory] = useState<DecisionCategory | null>(null);
  const [selectedDecision, setSelectedDecision] = useState<Decision | null>(null);
  const [confirming, setConfirming] = useState(false);

  if (!playerCountry) return null;

  const categories = Object.keys(DECISIONS_BY_CATEGORY) as DecisionCategory[];

  const handleSelectDecision = (d: Decision) => {
    if (usedDecisions.includes(d.id)) return;
    if (d.prerequisite && !d.prerequisite(playerCountry)) return;
    if (d.blockedFor?.includes(playerCountry.id)) return;
    setSelectedDecision(d);
    setConfirming(true);
  };

  const handleConfirm = async () => {
    if (!selectedDecision) return;
    applyDecision(selectedDecision);
    reactToDecision(selectedDecision); // fire-and-forget, quarter already advancing
    setConfirming(false);
    setSelectedDecision(null);
    setSelectedCategory(null);
    onApplied?.();
  };

  return (
    <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-white font-bold text-lg">Décisions</h3>
        <button
          onClick={passWithoutAction}
          className="bg-gray-600 hover:bg-gray-500 text-white text-sm px-3 py-1.5 rounded-lg transition-colors"
        >
          ⏭ Passer sans agir
        </button>
      </div>

      {/* Category selection */}
      {!selectedCategory && !confirming && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {categories.map((cat) => {
            const isBlocked = cohabitation?.blockedCategories.includes(cat) ?? false;
            return (
              <button
                key={cat}
                onClick={() => !isBlocked && setSelectedCategory(cat)}
                disabled={isBlocked}
                className={`text-sm p-3 rounded-lg transition-colors text-left ${isBlocked ? 'bg-gray-800 border border-amber-800 opacity-60 cursor-not-allowed' : 'bg-gray-700 hover:bg-gray-600 text-white'}`}
                title={isBlocked ? '🏛️ Cohabitation — catégorie bloquée' : undefined}
              >
                {CATEGORY_LABELS[cat]}
                {isBlocked && <div className="text-amber-500 text-xs mt-1">🏛️ Cohabitation</div>}
              </button>
            );
          }
          )}
        </div>
      )}

      {/* Decision list */}
      {selectedCategory && !confirming && (
        <div>
          <button
            onClick={() => setSelectedCategory(null)}
            className="text-gray-400 hover:text-white text-sm mb-3 flex items-center gap-1"
          >
            ← Retour
          </button>
          <div className="space-y-2">
            {(DECISIONS_BY_CATEGORY[selectedCategory] ?? []).map((d) => {
              const alreadyUsed = usedDecisions.includes(d.id);
              const locked = alreadyUsed || (d.prerequisite && !d.prerequisite(playerCountry)) ||
                d.blockedFor?.includes(playerCountry.id);
              return (
                <button
                  key={d.id}
                  onClick={() => handleSelectDecision(d)}
                  disabled={!!locked}
                  className={`w-full text-left p-3 rounded-lg border transition-colors text-sm
                    ${locked
                      ? 'bg-gray-800 border-gray-700 opacity-50 cursor-not-allowed'
                      : 'bg-gray-700 hover:bg-gray-600 border-gray-600 cursor-pointer'}`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-white font-medium">{d.label}</span>
                    <span className={`text-xs border px-1.5 py-0.5 rounded ${RISK_COLORS[d.risk]}`}>
                      {RISK_LABELS[d.risk]}
                    </span>
                  </div>
                  <p className="text-gray-400 text-xs">{d.description}</p>
                  {alreadyUsed && (
                    <p className="text-gray-500 text-xs mt-1">✓ Déjà utilisé ce trimestre</p>
                  )}
                  {locked && !alreadyUsed && (
                    <p className="text-red-400 text-xs mt-1">
                      🔒 {d.prerequisiteLabel ?? (d.blockedFor?.includes(playerCountry.id) ? 'Non disponible pour ce pays' : 'Conditions non remplies')}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Confirmation */}
      {confirming && selectedDecision && (
        <div className="space-y-4">
          <button
            onClick={() => { setConfirming(false); }}
            className="text-gray-400 hover:text-white text-sm flex items-center gap-1"
          >
            ← Retour
          </button>

          <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-white font-bold">{selectedDecision.label}</h4>
              <span className={`text-xs border px-2 py-1 rounded ${RISK_COLORS[selectedDecision.risk]}`}>
                {RISK_LABELS[selectedDecision.risk]}
              </span>
            </div>
            <p className="text-gray-300 text-sm mb-4">{selectedDecision.description}</p>

            {/* Immediate effects */}
            <div className="mb-3">
              <h5 className="text-xs text-gray-400 uppercase mb-2">Effets immédiats</h5>
              <div className="flex flex-wrap gap-1">
                {Object.entries(selectedDecision.immediateEffects).map(([key, val]) => (
                  <span key={key} className={`text-xs px-2 py-0.5 rounded ${(val as number) > 0 ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}>
                    {key}: {(val as number) > 0 ? '+' : ''}{val}
                  </span>
                ))}
              </div>
            </div>

            {/* Delayed effects */}
            {Object.keys(selectedDecision.delayedEffects).length > 0 && (
              <div className="mb-3">
                <h5 className="text-xs text-gray-400 uppercase mb-2">
                  Effets différés (T+{selectedDecision.delayTurns})
                </h5>
                <div className="flex flex-wrap gap-1">
                  {Object.entries(selectedDecision.delayedEffects).map(([key, val]) => (
                    <span key={key} className={`text-xs px-2 py-0.5 rounded opacity-80 ${(val as number) > 0 ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}>
                      ⏳ {key}: {(val as number) > 0 ? '+' : ''}{val}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Conditional effects */}
            {selectedDecision.conditionalEffects?.map((cond, i) => (
              <div key={i} className={`text-xs p-2 rounded mb-2 ${cond.condition(playerCountry) ? 'bg-red-900 text-red-300' : 'bg-gray-600 text-gray-400'}`}>
                ⚠️ {cond.label}
                {cond.condition(playerCountry) && (
                  <span className="ml-1 font-bold">[ACTIF]</span>
                )}
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleConfirm}
              disabled={loading}
              className="flex-1 bg-green-600 hover:bg-green-500 text-white py-2 rounded-lg transition-colors disabled:opacity-50 font-medium shadow-lg shadow-green-500/30"
            >
              {loading ? '⏳ Analyse en cours...' : '✅ Confirmer'}
            </button>
            <button
              onClick={() => { setConfirming(false); setSelectedDecision(null); }}
              className="flex-1 bg-gray-600 hover:bg-gray-500 text-white py-2 rounded-lg transition-colors"
            >
              Annuler
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
