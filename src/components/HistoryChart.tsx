import React from 'react';
import { useGameStore } from '../store/gameStore';

type ChartKey = 'inflation' | 'gdpGrowth' | 'confidence' | 'debtRatio' | 'unemployment' | 'popularity';

const CHARTS: { key: ChartKey; label: string; color: string; inverse: boolean }[] = [
  { key: 'inflation', label: 'Inflation %', color: '#f87171', inverse: true },
  { key: 'gdpGrowth', label: 'Croissance %', color: '#34d399', inverse: false },
  { key: 'confidence', label: 'Confiance', color: '#60a5fa', inverse: false },
  { key: 'debtRatio', label: 'Dette/PIB %', color: '#fbbf24', inverse: true },
];

function Sparkline({ data, color, inverse }: { data: number[]; color: string; inverse: boolean }) {
  if (data.length < 2) return <div className="h-12 flex items-center justify-center text-gray-600 text-xs">Pas encore de données</div>;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const W = 200;
  const H = 48;
  const pad = 4;

  const points = data.map((v, i) => {
    const x = pad + (i / (data.length - 1)) * (W - pad * 2);
    const y = H - pad - ((v - min) / range) * (H - pad * 2);
    return `${x},${y}`;
  }).join(' ');

  const lastVal = data[data.length - 1];
  const prevVal = data[data.length - 2];
  const trend = lastVal - prevVal;
  const trendColor = inverse
    ? (trend > 0.05 ? '#f87171' : trend < -0.05 ? '#34d399' : '#9ca3af')
    : (trend > 0.05 ? '#34d399' : trend < -0.05 ? '#f87171' : '#9ca3af');

  return (
    <div className="relative">
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-12">
        <polyline
          points={points}
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinejoin="round"
          opacity="0.8"
        />
        {(() => {
          const last = data[data.length - 1];
          const x = W - pad;
          const y = H - pad - ((last - min) / range) * (H - pad * 2);
          return <circle cx={x} cy={y} r="3" fill={color} />;
        })()}
      </svg>
      <div className="flex justify-between text-xs text-gray-500 mt-0.5">
        <span>{min.toFixed(1)}</span>
        <span style={{ color: trendColor }} className="font-medium">{lastVal.toFixed(1)}</span>
        <span>{max.toFixed(1)}</span>
      </div>
    </div>
  );
}

export function HistoryChart() {
  const indicatorHistory = useGameStore(s => (s as any).indicatorHistory ?? []);
  const last8 = indicatorHistory.slice(-8);

  if (last8.length === 0) return null;

  return (
    <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
      <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
        📈 Évolution des indicateurs
        <span className="text-gray-500 font-normal text-xs">({last8.length} derniers tours)</span>
      </h3>
      <div className="grid grid-cols-2 gap-4">
        {CHARTS.map(chart => (
          <div key={chart.key}>
            <div className="text-xs text-gray-400 mb-1">{chart.label}</div>
            <Sparkline
              data={last8.map((e: any) => e[chart.key])}
              color={chart.color}
              inverse={chart.inverse}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
