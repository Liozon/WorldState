import React from 'react';
import { useGameState } from '../hooks/useGameState';
import { useGameStore } from '../store/gameStore';
import { StatBar } from './StatBar';
import { getRatingScore } from '../engine/calculator';

export function Dashboard() {
  const { playerCountry, quarter, year, turn, pendingEffects } = useGameState();
  const snapshot = useGameStore(s => (s as any).snapshot);
  if (!playerCountry) return null;

  const prev = snapshot?.[playerCountry.id];

  const c = playerCountry;
  const ratingScore = getRatingScore(c.creditRating);
  const isCritical = c.confidence < 30 || c.inflation > 15 || c.debtRatio > 150;

  return (
    <div className={`bg-gray-800 rounded-xl p-4 border ${isCritical ? 'border-red-500 animate-pulse' : 'border-gray-700'}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-3xl">{c.flag}</span>
          <div>
            <h2 className="text-lg font-bold text-white">{c.name}</h2>
            <span className="text-xs text-gray-400 uppercase tracking-wider">{c.tier.replace('_', ' ')}</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-white font-bold">Q{quarter} {year}</div>
          <div className="text-gray-400 text-sm">Tour {turn}</div>
        </div>
      </div>

      {/* GDP Banner */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="bg-gray-750 bg-opacity-50 rounded-lg p-3 text-center border border-gray-600">
          <div className="text-gray-400 text-xs mb-1">PIB</div>
          <div className="text-white font-bold">{c.gdp.toLocaleString()} Md$</div>
        </div>
        <div className="bg-gray-750 bg-opacity-50 rounded-lg p-3 text-center border border-gray-600">
          <div className="text-gray-400 text-xs mb-1">Note souveraine</div>
          <div className={`font-bold text-lg ${ratingScore >= 12 ? 'text-green-400' : ratingScore >= 8 ? 'text-amber-400' : 'text-red-400'}`}>
            {c.creditRating}
          </div>
        </div>
      </div>

      {/* Stat Bars */}
      <div className="space-y-1">
        <StatBar label="Croissance PIB" value={c.gdpGrowth} max={15} indicator="generic" suffix="%" animate={c.gdpGrowth < -2} previousValue={prev?.gdpGrowth} />
        <StatBar label="Inflation" value={c.inflation} max={50} indicator="inflation" suffix="%" animate={c.inflation > 15} previousValue={prev?.inflation} />
        <StatBar label="Chômage" value={c.unemployment} max={30} indicator="unemployment" suffix="%" previousValue={prev?.unemployment} />
        <StatBar label="Dette / PIB" value={c.debtRatio} max={300} indicator="debt" suffix="%" animate={c.debtRatio > 150} previousValue={prev?.debtRatio} />
        <StatBar label="Réserves" value={c.reserves} max={1000} indicator="reserves" suffix=" Md$" decimals={0} previousValue={prev?.reserves} />
        <StatBar label="Confiance" value={c.confidence} max={100} indicator="confidence" animate={c.confidence < 20} previousValue={prev?.confidence} />
        <StatBar label="Taux directeur" value={c.interestRate} max={100} indicator="generic" suffix="%" previousValue={prev?.interestRate} />
        <StatBar label="Popularité" value={c.popularity} max={100} indicator="confidence" animate={c.popularity < 10} previousValue={prev?.popularity} />
      </div>

      {/* Pending Effects */}
      {pendingEffects.filter(e => e.targetCountry === playerCountry.id).length > 0 && (
        <div className="mt-4 border-t border-gray-700 pt-3">
          <h4 className="text-xs text-gray-400 uppercase tracking-wider mb-2">Effets différés</h4>
          {pendingEffects
            .filter(e => e.targetCountry === playerCountry.id)
            .map(effect => (
              <div key={effect.id} className="text-xs text-amber-400 flex items-center gap-1 mb-1">
                <span>⏳</span>
                <span>{effect.label}</span>
                <span className="text-gray-500">— Tour {effect.appliesAtTurn}</span>
              </div>
            ))}
        </div>
      )}

      {/* Critical Alert */}
      {isCritical && (
        <div className="mt-3 bg-red-900 bg-opacity-50 rounded-lg p-2 text-red-300 text-xs flex items-center gap-2">
          <span>🚨</span>
          <span>Situation économique critique — Action urgente requise</span>
        </div>
      )}
    </div>
  );
}
