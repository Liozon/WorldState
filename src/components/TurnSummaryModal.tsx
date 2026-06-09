import React from 'react';
import { useGameStore } from '../store/gameStore';
import { COUNTRY_OBJECTIVES } from '../engine/objectives';

export function TurnSummaryModal() {
  const summary = useGameStore(s => s.turnSummary);
  const dismissTurnSummary = useGameStore(s => s.dismissTurnSummary);
  const pendingEventChoice = useGameStore(s => s.pendingEventChoice);
  const playerCountry = useGameStore(s => s.playerCountry);

  const pendingChainEventChoice = useGameStore(s => s.pendingChainEventChoice);

  if (!summary || pendingEventChoice || pendingChainEventChoice) return null;

  const objectives = COUNTRY_OBJECTIVES[playerCountry];
  const allObjs = objectives ? [objectives.main, objectives.secondary, objectives.bonus] : [];

  function deltaColor(val: number, inverse = false) {
    if (Math.abs(val) < 0.05) return 'text-gray-400';
    const isGood = inverse ? val < 0 : val > 0;
    return isGood ? 'text-green-400' : 'text-red-400';
  }

  function deltaIcon(val: number, inverse = false) {
    if (Math.abs(val) < 0.05) return '→';
    const isGood = inverse ? val < 0 : val > 0;
    return isGood ? '▲' : '▼';
  }

  const deltas = [
    { label: 'Croissance', key: 'gdpGrowth', value: summary.playerDeltas.gdpGrowth, inverse: false, suffix: '%' },
    { label: 'Inflation', key: 'inflation', value: summary.playerDeltas.inflation, inverse: true, suffix: '%' },
    { label: 'Chômage', key: 'unemployment', value: summary.playerDeltas.unemployment, inverse: true, suffix: '%' },
    { label: 'Dette/PIB', key: 'debtRatio', value: summary.playerDeltas.debtRatio, inverse: true, suffix: '%' },
    { label: 'Confiance', key: 'confidence', value: summary.playerDeltas.confidence, inverse: false, suffix: '' },
    { label: 'Popularité', key: 'popularity', value: summary.playerDeltas.popularity, inverse: false, suffix: '' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-60">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-md shadow-2xl">
        <div className="p-5 border-b border-gray-700">
          <div className="text-gray-400 text-xs font-medium mb-1">Fin du trimestre</div>
          <h2 className="text-xl font-black text-white">Q{summary.quarter} {summary.year}</h2>
          <div className="text-gray-500 text-xs">Tour {summary.turn}</div>
        </div>

        <div className="p-5 space-y-4">
          {summary.eventTitle && (
            <div className="bg-amber-950 border border-amber-700 rounded-lg p-3 text-sm text-amber-300">
              🌍 <span className="font-medium">Événement :</span> {summary.eventTitle}
            </div>
          )}

          {summary.chainEventTitle && (
            <div className="bg-purple-950 border border-purple-700 rounded-lg p-3 text-sm text-purple-300">
              ⛓️ <span className="font-medium">Événement en chaîne :</span> {summary.chainEventTitle}
            </div>
          )}

          {summary.projectCompleted && (
            <div className="bg-green-950 border border-green-700 rounded-lg p-3 text-sm text-green-300">
              🔬 <span className="font-medium">Projet terminé :</span> {summary.projectCompleted}
            </div>
          )}

          <div>
            <h3 className="text-xs text-gray-400 uppercase tracking-wider mb-2">Vos indicateurs ce trimestre</h3>
            <div className="grid grid-cols-3 gap-2">
              {deltas.map(d => (
                <div key={d.key} className="bg-gray-800 rounded-lg p-2 text-center">
                  <div className="text-gray-500 text-xs mb-1">{d.label}</div>
                  <div className={`text-sm font-bold ${deltaColor(d.value, d.inverse)}`}>
                    {deltaIcon(d.value, d.inverse)} {d.value > 0 ? '+' : ''}{d.value.toFixed(1)}{d.suffix}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {summary.objectivesCompleted.length > 0 && (
            <div className="bg-green-950 border border-green-700 rounded-lg p-3">
              <div className="text-green-400 font-bold text-sm mb-1">🏆 Objectif(s) accompli(s) !</div>
              {summary.objectivesCompleted.map(id => {
                const obj = allObjs.find(o => o.id === id);
                return obj ? (
                  <div key={id} className="text-green-300 text-xs">{obj.icon} {obj.label} (+{obj.points} pts)</div>
                ) : null;
              })}
            </div>
          )}

          {summary.worldHeadlines.length > 0 && (
            <div>
              <h3 className="text-xs text-gray-400 uppercase tracking-wider mb-2">Dans le monde</h3>
              <div className="space-y-1">
                {summary.worldHeadlines.map((h, i) => (
                  <div key={i} className="text-xs text-gray-300 bg-gray-800 rounded p-2">{h}</div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-gray-700">
          <button
            onClick={dismissTurnSummary}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl transition-colors"
          >
            Continuer →
          </button>
        </div>
      </div>
    </div>
  );
}
