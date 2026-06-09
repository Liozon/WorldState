import { CountryState, CountryId, Decision } from './types';
import { DECISIONS } from './decisions';

// Simple rule-based AI: picks the most appropriate decision for each country's situation
export function pickAIDecision(country: CountryState): Decision | null {
  // Priority rules: most urgent problem first

  // Hyperinflation → emergency rate hike
  if (country.inflation > 40) {
    const d = DECISIONS.find(d => d.id === 'rate_hike_strong');
    return d ?? null;
  }

  // Recession → stimulus or rate cut
  if (country.gdpGrowth < -1) {
    if (country.debtRatio < 100) {
      return DECISIONS.find(d => d.id === 'stimulus') ?? null;
    } else {
      return DECISIONS.find(d => d.id === 'rate_cut') ?? null;
    }
  }

  // High inflation → rate hike
  if (country.inflation > 8) {
    return DECISIONS.find(d => d.id === 'rate_hike_mild') ?? null;
  }

  // Confidence crisis → tax cut or rate cut
  if (country.confidence < 30) {
    if (country.debtRatio < 80) {
      return DECISIONS.find(d => d.id === 'tax_cut') ?? null;
    } else {
      return DECISIONS.find(d => d.id === 'rate_cut') ?? null;
    }
  }

  // Debt spiral → austerity
  if (country.debtRatio > 150 && country.popularity > 20) {
    return DECISIONS.find(d => d.id === 'austerity_severe') ?? null;
  }

  // High unemployment → stimulus
  if (country.unemployment > 12 && country.debtRatio < 120) {
    return DECISIONS.find(d => d.id === 'stimulus') ?? null;
  }

  // Good shape → structural reform for long-term gains
  if (country.confidence > 60 && country.inflation < 5 && country.debtRatio < 80) {
    return DECISIONS.find(d => d.id === 'structural_reform') ?? null;
  }

  // Default: mild rate adjustment based on inflation
  if (country.inflation > 5) {
    return DECISIONS.find(d => d.id === 'rate_hike_mild') ?? null;
  }

  return DECISIONS.find(d => d.id === 'rate_cut') ?? null;
}

export function applyAIDecisions(
  countries: Record<CountryId, CountryState>,
  playerCountry: CountryId,
  activity = 1
): { countries: Record<CountryId, CountryState>; aiActions: Record<CountryId, string> } {
  const updated = { ...countries };
  const aiActions: Record<string, string> = {};

  for (const [id, country] of Object.entries(countries) as [CountryId, CountryState][]) {
    if (id === playerCountry) continue;
    if (activity < 1 && Math.random() > activity) continue;

    const decision = pickAIDecision(country);
    if (!decision) continue;

    // Apply immediate effects
    const next = { ...country };
    for (const [key, val] of Object.entries(decision.immediateEffects)) {
      if (typeof val === 'number' && typeof (next as any)[key] === 'number') {
        (next as any)[key] = (next as any)[key] + val;
      }
    }
    // Apply conditional effects
    if (decision.conditionalEffects) {
      for (const cond of decision.conditionalEffects) {
        if (cond.condition(country)) {
          for (const [key, val] of Object.entries(cond.effects)) {
            if (typeof val === 'number' && typeof (next as any)[key] === 'number') {
              (next as any)[key] = (next as any)[key] + (val as number);
            }
          }
        }
      }
    }
    updated[id] = next;
    aiActions[id] = decision.label;
  }

  return { countries: updated, aiActions: aiActions as Record<CountryId, string> };
}
