import React from 'react';
import { useGameState } from '../hooks/useGameState';
import { useGameStore } from '../store/gameStore';
import { getRatingScore } from '../engine/calculator';
import { COUNTRY_TRAITS } from '../engine/countryTraits';

// Trend arrow based on history of last 3 turns
function getTrendArrow(current: number, history: number[]): string {
  if (history.length < 2) return '→';
  const last = history.slice(-3);
  const delta = last[last.length - 1] - last[0];
  if (delta > 2) return '↑↑';
  if (delta > 0.5) return '↑';
  if (delta < -2) return '↓↓';
  if (delta < -0.5) return '↓';
  return '→';
}

function getTrendColor(arrow: string): string {
  if (arrow === '↑↑' || arrow === '↑') return 'text-green-400';
  if (arrow === '↓↓' || arrow === '↓') return 'text-red-400';
  return 'text-gray-400';
}

interface GaugeBarProps {
  label: string;
  value: number;
  max: number;
  suffix?: string;
  decimals?: number;
  dangerThreshold?: number;
  warningThreshold?: number;
  invertColors?: boolean; // true = high value is bad (inflation, debt, unemployment)
  trendArrow?: string;
  pulsing?: boolean;
}

function GaugeBar({
  label,
  value,
  max,
  suffix = '',
  decimals = 1,
  dangerThreshold,
  warningThreshold,
  invertColors = false,
  trendArrow = '→',
  pulsing = false,
}: GaugeBarProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const dangerPct = dangerThreshold ? (dangerThreshold / max) * 100 : null;
  const warningPct = warningThreshold ? (warningThreshold / max) * 100 : null;

  // Color of fill
  let fillColor = 'bg-green-500';
  if (invertColors) {
    if (dangerThreshold && value >= dangerThreshold) fillColor = 'bg-red-500';
    else if (warningThreshold && value >= warningThreshold) fillColor = 'bg-amber-500';
  } else {
    if (dangerThreshold && value <= dangerThreshold) fillColor = 'bg-red-500';
    else if (warningThreshold && value <= warningThreshold) fillColor = 'bg-amber-500';
  }

  const trendColor = getTrendColor(trendArrow);
  const displayValue = value.toFixed(decimals);

  return (
    <div className={`${pulsing ? 'ring-1 ring-red-500 rounded animate-pulse' : ''} px-1 py-0.5`}>
      <div className="flex items-center justify-between mb-0.5">
        <span className="text-xs text-gray-400">{label}</span>
        <div className="flex items-center gap-1">
          <span className={`text-xs font-mono ${trendColor}`}>{trendArrow}</span>
          <span className="text-xs font-bold text-white">{displayValue}{suffix}</span>
        </div>
      </div>
      <div className="relative h-2 bg-gray-700 rounded-full overflow-hidden">
        {/* Danger zone marker */}
        {dangerPct && (
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-red-600 opacity-60 z-10"
            style={{ left: `${dangerPct}%` }}
          />
        )}
        {/* Warning zone marker */}
        {warningPct && !dangerPct && (
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-amber-600 opacity-60 z-10"
            style={{ left: `${warningPct}%` }}
          />
        )}
        {/* Fill bar */}
        <div
          className={`h-full transition-all duration-500 ${fillColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function Dashboard() {
  const { playerCountry, quarter, year, turn, pendingEffects } = useGameState();
  const snapshot = useGameStore(s => (s as any).snapshot);
  const indicatorHistory = useGameStore(s => s.indicatorHistory);
  const activeCrises = useGameStore(s => s.activeCrises);

  if (!playerCountry) return null;

  const prev = snapshot?.[playerCountry.id];
  const c = playerCountry;
  const ratingScore = getRatingScore(c.creditRating);

  // Compute trend history for each indicator (last 5 entries)
  const recent = indicatorHistory.slice(-5);
  const trend = (key: keyof typeof recent[0]) =>
    getTrendArrow(c[key as keyof typeof c] as number, recent.map(r => r[key] as number));

  // Check crisis types for pulsing borders
  const hasCrisis = (type: string) => activeCrises?.some(cr => cr.id === type);
  const traits = COUNTRY_TRAITS[c.id] ?? [];

  return (
    <div className={`bg-gray-800 rounded-xl p-4 border ${
      activeCrises && activeCrises.some(cr => cr.severity === 'critical')
        ? 'border-red-500'
        : activeCrises && activeCrises.length > 0
        ? 'border-amber-500'
        : 'border-gray-700'
    }`}>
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

      {/* GDP + Rating */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="bg-gray-750 bg-opacity-50 rounded-lg p-3 text-center border border-gray-600">
          <div className="text-gray-400 text-xs mb-1">PIB</div>
          <div className="text-white font-bold">{c.gdp.toLocaleString()} Md$</div>
        </div>
        <div className={`bg-gray-750 bg-opacity-50 rounded-lg p-3 text-center border ${
          hasCrisis('credit_default') ? 'border-red-500 animate-pulse' : 'border-gray-600'
        }`}>
          <div className="text-gray-400 text-xs mb-1">Note souveraine</div>
          <div className={`font-bold text-lg ${ratingScore >= 12 ? 'text-green-400' : ratingScore >= 8 ? 'text-amber-400' : 'text-red-400'}`}>
            {c.creditRating}
          </div>
        </div>
      </div>

      {/* Gauge Bars */}
      <div className="space-y-1.5">
        <GaugeBar
          label="Croissance PIB"
          value={c.gdpGrowth}
          max={15}
          suffix="%"
          dangerThreshold={0}
          warningThreshold={1}
          trendArrow={trend('gdpGrowth')}
        />
        <GaugeBar
          label="Inflation"
          value={c.inflation}
          max={50}
          suffix="%"
          invertColors
          warningThreshold={15}
          dangerThreshold={25}
          trendArrow={trend('inflation')}
          pulsing={hasCrisis('hyperinflation') && activeCrises.find(cr => cr.id === 'hyperinflation')?.severity === 'critical'}
        />
        <GaugeBar
          label="Chômage"
          value={c.unemployment}
          max={30}
          suffix="%"
          invertColors
          warningThreshold={12}
          dangerThreshold={20}
          trendArrow={trend('unemployment')}
        />
        <GaugeBar
          label="Dette / PIB"
          value={c.debtRatio}
          max={300}
          suffix="%"
          invertColors
          warningThreshold={90}
          dangerThreshold={120}
          trendArrow={trend('debtRatio')}
          pulsing={hasCrisis('debt_spiral') && activeCrises.find(cr => cr.id === 'debt_spiral')?.severity === 'critical'}
        />
        <GaugeBar
          label="Réserves"
          value={c.reserves}
          max={1000}
          suffix=" Md$"
          decimals={0}
          dangerThreshold={50}
          warningThreshold={100}
          trendArrow={prev ? getTrendArrow(c.reserves, [prev.reserves, c.reserves]) : '→'}
        />
        <GaugeBar
          label="Confiance"
          value={c.confidence}
          max={100}
          dangerThreshold={20}
          warningThreshold={30}
          trendArrow={trend('confidence')}
          pulsing={hasCrisis('social_collapse') && activeCrises.find(cr => cr.id === 'social_collapse')?.severity === 'critical'}
        />
        <GaugeBar
          label="Taux directeur"
          value={c.interestRate}
          max={100}
          suffix="%"
          invertColors
          warningThreshold={20}
          dangerThreshold={40}
          trendArrow={prev ? getTrendArrow(c.interestRate, [prev.interestRate, c.interestRate]) : '→'}
        />
        <GaugeBar
          label="Popularité"
          value={c.popularity}
          max={100}
          dangerThreshold={15}
          warningThreshold={25}
          trendArrow={trend('popularity')}
          pulsing={hasCrisis('social_collapse') && activeCrises.find(cr => cr.id === 'social_collapse')?.severity === 'critical'}
        />
      </div>

      {/* Country Traits */}
      {traits.length > 0 && (
        <div className="mt-4 border-t border-gray-700 pt-3">
          <h4 className="text-xs text-gray-400 uppercase tracking-wider mb-2">Traits nationaux</h4>
          <div className="flex flex-wrap gap-1">
            {traits.map(trait => (
              <span
                key={trait.id}
                title={trait.description}
                className="text-xs px-2 py-0.5 rounded-full bg-blue-900 border border-blue-700 text-blue-300 cursor-help"
              >
                {trait.name}
              </span>
            ))}
          </div>
        </div>
      )}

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
    </div>
  );
}
