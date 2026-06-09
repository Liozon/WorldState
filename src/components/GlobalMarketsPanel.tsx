import React from 'react';
import { useGameStore } from '../store/gameStore';

function MarketTile({ label, icon, value, trend, description }: {
  label: string;
  icon: string;
  value: number;
  trend: number;
  description: string;
}) {
  const isUp = trend > 0.5;
  const isDown = trend < -0.5;
  const trendColor = isUp ? 'text-green-400' : isDown ? 'text-red-400' : 'text-gray-400';
  const trendIcon = isUp ? '▲' : isDown ? '▼' : '—';
  const barPct = Math.min(100, Math.max(0, (value / 300) * 100));
  const barColor = value > 150 ? 'bg-amber-500' : value < 70 ? 'bg-red-500' : 'bg-blue-500';

  return (
    <div className="bg-gray-900 rounded-lg p-3 border border-gray-700">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs text-gray-400 flex items-center gap-1">{icon} {label}</span>
        <span className={`text-sm font-bold ${trendColor}`}>
          {trendIcon} {value.toFixed(0)}
        </span>
      </div>
      <div className="w-full bg-gray-700 rounded-full h-1.5 mb-1.5">
        <div className={`h-1.5 rounded-full transition-all duration-500 ${barColor}`} style={{ width: `${barPct}%` }} />
      </div>
      <p className="text-xs text-gray-500 leading-tight">{description}</p>
    </div>
  );
}

export function GlobalMarketsPanel() {
  const markets = useGameStore(s => s.markets);
  if (!markets) return null;

  const energyDesc = markets.energyTrend > 2
    ? 'Hausse — Pression inflationniste sur les importateurs'
    : markets.energyTrend < -2
    ? 'Baisse — Soulagement pour les économies énergivores'
    : 'Stable';

  const stockDesc = markets.stockTrend > 3
    ? 'Hausse — Confiance mondiale en progression'
    : markets.stockTrend < -3
    ? 'Chute — Signal d\'alerte, fuite vers les actifs sûrs'
    : 'Consolidation';

  const goldDesc = markets.goldTrend > 2
    ? 'Hausse — Les investisseurs cherchent des valeurs refuges'
    : markets.goldTrend < -2
    ? 'Baisse — Retour de la confiance mondiale'
    : 'Neutre';

  return (
    <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
      <h3 className="text-sm font-bold text-white mb-3">🌐 Marchés Galactiques</h3>
      <div className="space-y-2">
        <MarketTile
          label="Énergie"
          icon="⚡"
          value={markets.energyIndex}
          trend={markets.energyTrend}
          description={energyDesc}
        />
        <MarketTile
          label="Indice Boursier"
          icon="📊"
          value={markets.stockIndex}
          trend={markets.stockTrend}
          description={stockDesc}
        />
        <MarketTile
          label="Or / Valeur Refuge"
          icon="🪙"
          value={markets.goldIndex}
          trend={markets.goldTrend}
          description={goldDesc}
        />
      </div>
    </div>
  );
}
