import React from 'react';
import { useGameStore } from '../store/gameStore';
import { CrisisAlert as CrisisAlertType } from '../engine/types';

function CrisisBanner({ crisis }: { crisis: CrisisAlertType }) {
  const isCritical = crisis.severity === 'critical';

  return (
    <div
      className={`rounded-lg p-3 border ${
        isCritical
          ? 'bg-red-950 border-red-500 text-red-200'
          : 'bg-orange-950 border-orange-500 text-orange-200'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1">
          <div className={`font-bold text-sm flex items-center gap-1 ${isCritical ? 'animate-pulse' : ''}`}>
            {isCritical ? '🚨' : '⚠️'}
            <span>{crisis.title}</span>
          </div>
          <div className="text-xs mt-1 opacity-80">{crisis.description}</div>
          <div className={`text-xs mt-1 font-medium ${isCritical ? 'text-red-300' : 'text-orange-300'}`}>
            {crisis.recommendation}
          </div>
        </div>
        {crisis.turnsUntilGameOver !== undefined && (
          <div className={`text-xs font-bold px-2 py-1 rounded whitespace-nowrap ${
            isCritical ? 'bg-red-700 text-red-100' : 'bg-orange-700 text-orange-100'
          }`}>
            {crisis.turnsUntilGameOver} tour{crisis.turnsUntilGameOver !== 1 ? 's' : ''}
          </div>
        )}
      </div>
    </div>
  );
}

export function CrisisAlertPanel() {
  const activeCrises = useGameStore(s => s.activeCrises);

  if (!activeCrises || activeCrises.length === 0) return null;

  return (
    <div className="space-y-2">
      {activeCrises.map(crisis => (
        <CrisisBanner key={crisis.id} crisis={crisis} />
      ))}
    </div>
  );
}
