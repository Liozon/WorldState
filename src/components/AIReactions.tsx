import React from 'react';
import { useGameState } from '../hooks/useGameState';

const REACTION_CARDS = [
  { key: 'press', label: '📰 Presse', bgClass: 'bg-blue-900 bg-opacity-30 border-blue-700' },
  { key: 'opposition', label: '🗣️ Opposition', bgClass: 'bg-red-900 bg-opacity-30 border-red-700' },
  { key: 'markets', label: '📊 Marchés', bgClass: 'bg-green-900 bg-opacity-30 border-green-700' },
  { key: 'lesson', label: '📚 Leçon historique', bgClass: 'bg-purple-900 bg-opacity-30 border-purple-700' },
];

export function AIReactions() {
  const { lastAIReaction } = useGameState();

  if (!lastAIReaction) {
    return <p className="text-gray-500 text-xs text-center py-4">Prenez une décision pour voir les réactions de la presse, de l'opposition et des marchés.</p>;
  }

  return (
    <div>
      <h3 className="text-white font-bold mb-3 flex items-center gap-2">
        🤖 Réactions
      </h3>
      <div className="space-y-3">
        {REACTION_CARDS.map(({ key, label, bgClass }) => {
          const text = lastAIReaction[key as keyof typeof lastAIReaction];
          if (!text) return null;
          return (
            <div key={key} className={`rounded-lg p-3 border ${bgClass}`}>
              <div className="text-xs text-gray-400 uppercase tracking-wider mb-1">{label}</div>
              <p className="text-gray-200 text-sm">{text}</p>
            </div>
          );
        })}
        {lastAIReaction.internationalReaction && (
          <div className="rounded-lg p-3 border bg-amber-900 bg-opacity-30 border-amber-700">
            <div className="text-xs text-gray-400 uppercase tracking-wider mb-1">🌐 Réaction internationale</div>
            <p className="text-gray-200 text-sm">{lastAIReaction.internationalReaction}</p>
          </div>
        )}
      </div>
    </div>
  );
}
