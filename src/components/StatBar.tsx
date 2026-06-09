import React from 'react';
import { getStatusColor, getStatusBgColor, IndicatorType } from '../utils/colors';

interface StatBarProps {
  label: string;
  value: number;
  max: number;
  indicator: IndicatorType;
  suffix?: string;
  decimals?: number;
  animate?: boolean;
  previousValue?: number;
}

export function StatBar({ label, value, max, indicator, suffix = '', decimals = 1, animate = false, previousValue }: StatBarProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const colorText = getStatusColor(value, indicator);
  const colorBg = getStatusBgColor(value, indicator);

  // Trend arrow
  let trend: React.ReactNode = null;
  if (previousValue !== undefined) {
    const diff = value - previousValue;
    if (Math.abs(diff) > 0.05) {
      const inverseIndicators = ['inflation', 'debt', 'unemployment'];
      const isInverse = inverseIndicators.includes(indicator);
      const isGood = isInverse ? diff < 0 : diff > 0;
      trend = (
        <span className={`text-xs ml-1 ${isGood ? 'text-green-400' : 'text-red-400'}`}>
          {diff > 0 ? '↑' : '↓'}
        </span>
      );
    } else {
      trend = <span className="text-xs ml-1 text-gray-500">→</span>;
    }
  }

  return (
    <div className="mb-3">
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-400">{label}</span>
        <span className={`font-semibold ${colorText} ${animate ? 'animate-pulse' : ''} flex items-center`}>
          {value.toFixed(decimals)}{suffix}{trend}
        </span>
      </div>
      <div className="w-full bg-gray-700 rounded-full h-2">
        <div
          className={`h-2 rounded-full transition-all duration-500 ${colorBg}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
