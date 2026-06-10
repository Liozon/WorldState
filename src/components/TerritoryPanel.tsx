import React from 'react';
import { useGameStore } from '../store/gameStore';

const RESOURCE_ICONS: Record<string, string> = {
  energy: '⚡', minerals: '💎', tech: '🔬', agriculture: '🌾', finance: '🏦',
};

const COUNTRY_FLAGS: Record<string, string> = {
  solaris: '🌟', nexara: '🪐', verdania: '🌿', ketara: '✨',
  xynara: '❄️', ostaris: '🔥', lumeria: '💫', auron: '⚡',
};

export function TerritoryPanel() {
  const territories = useGameStore(s => s.territories);
  const playerCountry = useGameStore(s => s.playerCountry);
  const player = useGameStore(s => s.countries[s.playerCountry]);
  const claimTerritory = useGameStore(s => s.claimTerritory);

  const myTerritories = Object.values(territories).filter(t => t.controlledBy === playerCountry && !t.contested);
  const contestedTerritories = Object.values(territories).filter(t => t.contested);

  return (
    <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
      <div className="p-3 border-b border-gray-700">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white">🗺️ Territoires</h3>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-gray-400">⚔️ {player?.militaryStrength?.toFixed(0) ?? 0}</span>
            <span className="text-gray-400">💰 {player?.militaryBudget?.toFixed(1) ?? 0}% PIB</span>
          </div>
        </div>
      </div>

      <div className="p-3 space-y-3">
        {myTerritories.length > 0 && (
          <div>
            <div className="text-xs text-gray-400 uppercase tracking-wider mb-2">Vos territoires ({myTerritories.length})</div>
            <div className="space-y-1.5">
              {myTerritories.map(t => (
                <div key={t.id} className="bg-gray-900 rounded-lg p-2.5 border border-gray-700">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-white text-xs font-medium">{RESOURCE_ICONS[t.resource]} {t.name}</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {Object.entries(t.bonus).map(([key, val]) => (
                      <span key={key} className="text-xs bg-green-900 text-green-300 px-1.5 py-0.5 rounded">
                        +{val} {key}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {contestedTerritories.length > 0 && (
          <div>
            <div className="text-xs text-gray-400 uppercase tracking-wider mb-2">Territoires contestés</div>
            <div className="space-y-1.5">
              {contestedTerritories.map(t => {
                const canClaim = player?.militaryStrength >= 40 && t.controlledBy !== playerCountry;
                return (
                  <div key={t.id} className="bg-gray-900 rounded-lg p-2.5 border border-amber-800">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-amber-300 text-xs font-medium">{RESOURCE_ICONS[t.resource]} {t.name}</span>
                      <span className="text-xs text-gray-500">{COUNTRY_FLAGS[t.controlledBy]}</span>
                    </div>
                    <div className="flex flex-wrap gap-1 mb-2">
                      {Object.entries(t.bonus).map(([key, val]) => (
                        <span key={key} className="text-xs bg-amber-900 text-amber-300 px-1.5 py-0.5 rounded">
                          +{val} {key}
                        </span>
                      ))}
                    </div>
                    <button
                      onClick={() => claimTerritory(t.id)}
                      disabled={!canClaim}
                      className={`w-full text-xs py-1.5 rounded-lg font-medium transition-colors ${
                        canClaim
                          ? 'bg-amber-700 hover:bg-amber-600 text-white'
                          : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                      }`}
                    >
                      {canClaim ? '⚔️ Revendiquer (+0.3% budget militaire)' : '🔒 Force militaire insuffisante (min. 40)'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
