import React from 'react';
import { useGameStore } from '../store/gameStore';

const OUTCOME_LABELS: Record<string, string> = {
  triomphe: '🏆 Triomphe électoral !',
  victoire_etroite: '✅ Victoire étroite',
  cohabitation: '⚖️ Cohabitation',
  defaite: '💀 Défaite électorale',
};

const OUTCOME_COLORS: Record<string, string> = {
  triomphe: 'text-yellow-400 border-yellow-500 bg-yellow-950/50',
  victoire_etroite: 'text-green-400 border-green-500 bg-green-950/50',
  cohabitation: 'text-amber-400 border-amber-500 bg-amber-950/50',
  defaite: 'text-red-400 border-red-500 bg-red-950/50',
};

const OUTCOME_DESCRIPTIONS: Record<string, string> = {
  triomphe: 'La population vous plébiscite ! Votre mandat est renouvelé avec une large majorité.',
  victoire_etroite: 'Vous remportez les élections de justesse. Le pays reste uni derrière vous.',
  cohabitation: 'L\'opposition remporte une partie du pouvoir. Deux secteurs sont désormais bloqués pour 4 tours.',
  defaite: 'Votre popularité s\'est effondrée. Le peuple vous a renversé aux urnes.',
};

export function ElectionModal() {
  const pendingElection = useGameStore(s => s.pendingElection);
  const dismissElectionResult = useGameStore(s => s.dismissElectionResult);

  if (!pendingElection) return null;

  const { outcome, votePercent, confidenceDelta, scoreDelta, blockedCategories } = pendingElection;
  const colorClass = OUTCOME_COLORS[outcome] ?? 'text-white border-gray-500';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className={`bg-gray-900 border-2 rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl ${colorClass}`}>
        {/* Title */}
        <div className="text-center mb-6">
          <div className="text-5xl mb-3">🗳️</div>
          <h2 className="text-2xl font-black text-white mb-1">Résultats des Élections</h2>
          <p className="text-gray-400 text-sm">Tour {pendingElection.turn}</p>
        </div>

        {/* Vote percentage bar */}
        <div className="mb-6">
          <div className="flex justify-between text-sm text-gray-400 mb-1">
            <span>Résultat du vote</span>
            <span className="font-bold text-white">{votePercent.toFixed(1)}%</span>
          </div>
          <div className="relative h-4 bg-gray-700 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-1000 ${outcome === 'triomphe' ? 'bg-yellow-500' : outcome === 'victoire_etroite' ? 'bg-green-500' : outcome === 'cohabitation' ? 'bg-amber-500' : 'bg-red-500'}`}
              style={{ width: `${votePercent}%` }}
            />
            {/* 50% marker */}
            <div className="absolute top-0 bottom-0 w-0.5 bg-white opacity-50" style={{ left: '50%' }} />
          </div>
        </div>

        {/* Outcome */}
        <div className={`text-center text-xl font-bold mb-3 ${colorClass.split(' ')[0]}`}>
          {OUTCOME_LABELS[outcome]}
        </div>
        <p className="text-gray-300 text-sm text-center mb-6">
          {OUTCOME_DESCRIPTIONS[outcome]}
        </p>

        {/* Effects */}
        <div className="space-y-2 mb-6">
          {confidenceDelta !== 0 && (
            <div className={`flex items-center justify-between text-sm px-3 py-2 rounded-lg ${confidenceDelta > 0 ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'}`}>
              <span>Confiance</span>
              <span className="font-bold">{confidenceDelta > 0 ? '+' : ''}{confidenceDelta}</span>
            </div>
          )}
          {scoreDelta !== 0 && (
            <div className={`flex items-center justify-between text-sm px-3 py-2 rounded-lg ${scoreDelta > 0 ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'}`}>
              <span>Score</span>
              <span className="font-bold">{scoreDelta > 0 ? '+' : ''}{scoreDelta}</span>
            </div>
          )}
          {blockedCategories.length > 0 && (
            <div className="bg-amber-900/30 text-amber-400 px-3 py-2 rounded-lg text-sm">
              <div className="font-semibold mb-1">🏛️ Catégories bloquées (4 tours) :</div>
              <div className="flex gap-2 flex-wrap">
                {blockedCategories.map(cat => (
                  <span key={cat} className="px-2 py-0.5 bg-amber-800/50 rounded text-xs capitalize">{cat}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Dismiss */}
        <button
          onClick={dismissElectionResult}
          className="w-full py-3 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-500 transition-colors"
        >
          Continuer
        </button>
      </div>
    </div>
  );
}
