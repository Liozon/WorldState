import { CountryId, CountryState, WorldEvent } from './types';
import { clamp } from './calculator';

// Propagation matrix: how much a shock in country A affects country B
// Values represent multipliers (0-1 scale)
const PROPAGATION_MATRIX: Record<CountryId, Partial<Record<CountryId, number>>> = {
  solaris: {
    nexara: 0.6,
    xynara: 0.7,
    verdania: 0.55,
    lumeria: 0.5,
    ostaris: 0.45,
    auron: 0.5,
    ketara: 0.4,
  },
  nexara: {
    solaris: 0.4,
    xynara: 0.45,
    verdania: 0.5,
    lumeria: 0.45,
    ostaris: 0.3,
    auron: 0.4,
    ketara: 0.35,
  },
  xynara: {
    solaris: 0.2,
    nexara: 0.2,
    verdania: 0.15,
    lumeria: 0.15,
    ostaris: 0.25,
    auron: 0.1,
    ketara: 0.1,
  },
  verdania: {
    solaris: 0.05,
    nexara: 0.08,
    xynara: 0.04,
    lumeria: 0.04,
    ostaris: 0.03,
    auron: 0.25,
    ketara: 0.03,
  },
  lumeria: {
    solaris: 0.08,
    nexara: 0.1,
    xynara: 0.06,
    verdania: 0.05,
    ostaris: 0.05,
    auron: 0.03,
    ketara: 0.04,
  },
  ostaris: {
    solaris: 0.03,
    nexara: 0.04,
    xynara: 0.08,
    verdania: 0.02,
    lumeria: 0.03,
    auron: 0.02,
    ketara: 0.02,
  },
  auron: {
    solaris: 0.02,
    nexara: 0.03,
    xynara: 0.02,
    verdania: 0.08,
    lumeria: 0.01,
    ostaris: 0.02,
    ketara: 0.02,
  },
  ketara: {
    solaris: 0.01,
    nexara: 0.01,
    xynara: 0.01,
    verdania: 0.01,
    lumeria: 0.01,
    ostaris: 0.01,
    auron: 0.01,
  },
};

export function propagateEventEffects(
  world: Record<CountryId, CountryState>,
  event: WorldEvent
): Record<CountryId, CountryState> {
  const updated = { ...world };

  for (const [sourceId, effects] of Object.entries(event.effects)) {
    const source = sourceId as CountryId;
    if (!effects) continue;

    // Apply direct effects to source country
    const sourceCountry = { ...updated[source] };
    for (const [key, value] of Object.entries(effects)) {
      if (typeof value === 'number' && typeof (sourceCountry as any)[key] === 'number') {
        (sourceCountry as any)[key] = clamp(
          (sourceCountry as any)[key] + value,
          key === 'confidence' ? 0 : -1000,
          key === 'confidence' ? 100 : 10000
        );
      }
    }
    updated[source] = sourceCountry;

    // Propagate to other countries
    const matrix = PROPAGATION_MATRIX[source] ?? {};
    for (const [targetId, multiplier] of Object.entries(matrix)) {
      const target = targetId as CountryId;
      if (!multiplier || target === source) continue;

      const targetCountry = { ...updated[target] };

      // Propagate key economic signals
      if (effects.gdpGrowth) {
        (targetCountry as any).gdpGrowth = clamp(
          targetCountry.gdpGrowth + effects.gdpGrowth * multiplier * 0.5,
          -15, 20
        );
      }
      if (effects.confidence) {
        (targetCountry as any).confidence = clamp(
          targetCountry.confidence + effects.confidence * multiplier * 0.4,
          0, 100
        );
      }
      if (effects.inflation) {
        (targetCountry as any).inflation = clamp(
          targetCountry.inflation + effects.inflation * multiplier * 0.3,
          0, 200
        );
      }

      updated[target] = targetCountry;
    }
  }

  return updated;
}

export function computeRelationsEffect(
  world: Record<CountryId, CountryState>,
  playerId: CountryId,
  targetId: CountryId
): number {
  const relation = world[playerId]?.relations[targetId] ?? 0;
  // Positive relations reduce propagation of negative shocks
  // Negative relations amplify them
  return relation * 0.01;
}

export function getPropagationMultiplier(sourceId: CountryId, targetId: CountryId): number {
  return PROPAGATION_MATRIX[sourceId]?.[targetId] ?? 0;
}
