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
  inverse?: boolean;
}

export function StatBar({ label, value, max, indicator, suffix = '', decimals = 1, animate = false }: StatBarProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const colorText = getStatusColor(value, indicator);
  const colorBg = getStatusBgColor(value, indicator);

  return (
    <div className="mb-3">
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-400">{label}</span>
        <span className={`font-semibold ${colorText} ${animate ? 'animate-pulse' : ''}`}>
          {value.toFixed(decimals)}{suffix}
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
