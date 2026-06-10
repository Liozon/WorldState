import { CountryId, CountryState, PropagationEffect } from './types';
import { getPropagationMultiplier } from './propagation';

const COUNTRY_NAMES: Record<CountryId, string> = {
  solaris: 'Solara Prime', nexara: 'Xyndor', verdania: 'Veluris', ketara: "Keth'ara",
  xynara: 'Nordex', ostaris: 'Ostaris', lumeria: 'Sindhari', auron: 'Auron',
};
const COUNTRY_FLAGS: Record<CountryId, string> = {
  solaris: '🌟', nexara: '🪐', verdania: '🌿', ketara: '✨',
  xynara: '❄️', ostaris: '🔥', lumeria: '💫', auron: '⚡',
};

export function computePropagationReport(
  prevCountries: Record<CountryId, CountryState>,
  newCountries: Record<CountryId, CountryState>,
  playerCountry: CountryId
): PropagationEffect[] {
  const effects: PropagationEffect[] = [];
  const others = (Object.keys(prevCountries) as CountryId[]).filter(id => id !== playerCountry);

  for (const sourceId of others) {
    const mult = getPropagationMultiplier(sourceId, playerCountry);
    if (mult < 0.05) continue;

    const prev = prevCountries[sourceId];
    const curr = newCountries[sourceId];

    const gdpDelta = (curr.gdpGrowth - prev.gdpGrowth) * mult * 0.5;
    const inflDelta = (curr.inflation - prev.inflation) * mult * 0.3;
    const confDelta = (curr.confidence - prev.confidence) * mult * 0.4;

    if (Math.abs(gdpDelta) > 0.1) {
      effects.push({
        sourceCountry: sourceId,
        indicator: 'Croissance',
        delta: gdpDelta,
        label: `${COUNTRY_FLAGS[sourceId]} ${COUNTRY_NAMES[sourceId]} → Croissance ${gdpDelta > 0 ? '+' : ''}${gdpDelta.toFixed(2)}%`,
      });
    }
    if (Math.abs(inflDelta) > 0.1) {
      effects.push({
        sourceCountry: sourceId,
        indicator: 'Inflation',
        delta: inflDelta,
        label: `${COUNTRY_FLAGS[sourceId]} ${COUNTRY_NAMES[sourceId]} → Inflation ${inflDelta > 0 ? '+' : ''}${inflDelta.toFixed(2)}%`,
      });
    }
    if (Math.abs(confDelta) > 0.5) {
      effects.push({
        sourceCountry: sourceId,
        indicator: 'Confiance',
        delta: confDelta,
        label: `${COUNTRY_FLAGS[sourceId]} ${COUNTRY_NAMES[sourceId]} → Confiance ${confDelta > 0 ? '+' : ''}${confDelta.toFixed(1)}`,
      });
    }
  }

  // Sort by absolute impact, biggest first
  return effects.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta)).slice(0, 5);
}
