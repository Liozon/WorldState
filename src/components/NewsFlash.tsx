import React from 'react';
import { useGameState } from '../hooks/useGameState';

export function NewsFlash() {
  const { activeEvent, dismissEvent, playerCountry } = useGameState();

  if (!activeEvent) return null;

  // Get effects on player's country
  const playerEffects = playerCountry ? activeEvent.effects[playerCountry.id] : null;

  return (
    <div className="bg-amber-900 bg-opacity-40 rounded-xl p-4 border border-amber-600 animate-in">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-amber-300 font-bold text-sm uppercase tracking-wider">🌐 Événement mondial</span>
          </div>
          <h3 className="text-white font-bold text-lg mb-2">{activeEvent.title}</h3>
          <p className="text-gray-300 text-sm mb-3">{activeEvent.description}</p>

          {playerEffects && Object.keys(playerEffects).length > 0 && (
            <div className="mb-3">
              <h4 className="text-xs text-gray-400 uppercase mb-2">Impact sur votre pays</h4>
              <div className="flex flex-wrap gap-1">
                {Object.entries(playerEffects).map(([key, val]) => {
                  const v = val as number;
                  return (
                    <span key={key} className={`text-xs px-2 py-0.5 rounded ${v > 0 ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}>
                      {key}: {v > 0 ? '+' : ''}{v}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          <div className="bg-gray-800 rounded-lg p-2 text-xs text-blue-300 border border-blue-800">
            📚 {activeEvent.lesson}
          </div>
        </div>
        <button
          onClick={dismissEvent}
          className="text-gray-400 hover:text-white transition-colors flex-shrink-0 mt-1"
          aria-label="Fermer"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
