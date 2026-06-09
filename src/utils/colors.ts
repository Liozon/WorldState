export type IndicatorType = 'inflation' | 'debt' | 'unemployment' | 'confidence' | 'reserves' | 'generic';

export function getStatusColor(value: number, indicator: IndicatorType): string {
  const thresholds: Record<IndicatorType, { warn: number; danger: number; inverse: boolean }> = {
    inflation: { warn: 5, danger: 10, inverse: true },
    debt: { warn: 80, danger: 120, inverse: true },
    unemployment: { warn: 8, danger: 15, inverse: true },
    confidence: { warn: 50, danger: 30, inverse: false },
    reserves: { warn: 50, danger: 20, inverse: false },
    generic: { warn: 50, danger: 25, inverse: false },
  };
  const t = thresholds[indicator];
  if (t.inverse) {
    if (value >= t.danger) return 'text-red-500';
    if (value >= t.warn) return 'text-amber-500';
    return 'text-green-500';
  } else {
    if (value <= t.danger) return 'text-red-500';
    if (value <= t.warn) return 'text-amber-500';
    return 'text-green-500';
  }
}

export function getStatusBgColor(value: number, indicator: IndicatorType): string {
  const color = getStatusColor(value, indicator);
  if (color === 'text-red-500') return 'bg-red-500';
  if (color === 'text-amber-500') return 'bg-amber-500';
  return 'bg-green-500';
}
