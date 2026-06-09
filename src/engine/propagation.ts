import { CountryId, CountryState, WorldEvent } from './types';
import { clamp } from './calculator';

// Propagation matrix: how much a shock in country A affects country B
// Values represent multipliers (0-1 scale)
const PROPAGATION_MATRIX: Record<CountryId, Partial<Record<CountryId, number>>> = {
  usa: {
    china: 0.6,
    germany: 0.7,
    brazil: 0.55,
    india: 0.5,
    turkey: 0.45,
    argentina: 0.5,
    ghana: 0.4,
  },
  china: {
    usa: 0.4,
    germany: 0.45,
    brazil: 0.5,
    india: 0.45,
    turkey: 0.3,
    argentina: 0.4,
    ghana: 0.35,
  },
  germany: {
    usa: 0.2,
    china: 0.2,
    brazil: 0.15,
    india: 0.15,
    turkey: 0.25,
    argentina: 0.1,
    ghana: 0.1,
  },
  brazil: {
    usa: 0.05,
    china: 0.08,
    germany: 0.04,
    india: 0.04,
    turkey: 0.03,
    argentina: 0.25,
    ghana: 0.03,
  },
  india: {
    usa: 0.08,
    china: 0.1,
    germany: 0.06,
    brazil: 0.05,
    turkey: 0.05,
    argentina: 0.03,
    ghana: 0.04,
  },
  turkey: {
    usa: 0.03,
    china: 0.04,
    germany: 0.08,
    brazil: 0.02,
    india: 0.03,
    argentina: 0.02,
    ghana: 0.02,
  },
  argentina: {
    usa: 0.02,
    china: 0.03,
    germany: 0.02,
    brazil: 0.08,
    india: 0.01,
    turkey: 0.02,
    ghana: 0.02,
  },
  ghana: {
    usa: 0.01,
    china: 0.01,
    germany: 0.01,
    brazil: 0.01,
    india: 0.01,
    turkey: 0.01,
    argentina: 0.01,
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
