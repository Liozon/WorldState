import React, { useState, useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import { computeAdvisorSuggestion } from '../engine/advisor';
import { GameState } from '../engine/types';

const TONE_STYLES: Record<string, string> = {
  crisis: 'border-red-600 bg-red-950/60 text-red-200',
  warning: 'border-amber-600 bg-amber-950/50 text-amber-200',
  action: 'border-blue-600 bg-blue-950/50 text-blue-200',
  flavor: 'border-gray-700 bg-gray-800/70 text-gray-300',
};

export function AdvisorHint() {
  const turn = useGameStore(s => s.turn);
  const state = useGameStore();
  const [dismissedTurn, setDismissedTurn] = useState<number | null>(null);

  useEffect(() => {
    // New turn → un-dismiss
    if (dismissedTurn !== null && dismissedTurn !== turn) setDismissedTurn(null);
  }, [turn, dismissedTurn]);

  if (dismissedTurn === turn) return null;

  const suggestion = computeAdvisorSuggestion(state as GameState);

  return (
    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm animate-in ${TONE_STYLES[suggestion.tone]}`}>
      <span className="shrink-0">{suggestion.icon}</span>
      <span className="font-semibold shrink-0">🧑‍💼 Conseiller :</span>
      <span className="flex-1 min-w-0">{suggestion.text}</span>
      <button
        onClick={() => setDismissedTurn(turn)}
        className="shrink-0 text-gray-400 hover:text-white px-1"
        aria-label="Ignorer pour ce tour"
      >
        ✕
      </button>
    </div>
  );
}
