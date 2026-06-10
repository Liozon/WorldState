import { CountryState, CreditRating } from './types';

export function computeInflationDelta(state: CountryState, moneySupplyDelta: number): number {
  const quantityEffect = moneySupplyDelta * 0.35;
  const demandEffect = -state.unemployment * 0.04;
  const confidenceEffect = state.confidence < 40 ? (40 - state.confidence) * 0.08 : 0;
  const rateEffect = -state.interestRate * 0.12;
  const noise = (Math.random() - 0.5) * 0.4;
  return quantityEffect + demandEffect + confidenceEffect + rateEffect + noise;
}

export function computeUnemploymentDelta(state: CountryState): number {
  const phillipsFactor = -(state.inflation - 3) * 0.06;
  const ratePressure = state.interestRate > 5 ? (state.interestRate - 5) * 0.08 : 0;
  const nairu: Record<string, number> = {
    hyperpuissance: 4,
    puissance: 5.5,
    emergent: 8,
    petit_etat: 11,
  };
  const reversion = (state.unemployment - nairu[state.tier]) * -0.05;
  const noise = (Math.random() - 0.5) * 0.3;
  return phillipsFactor + ratePressure + reversion + noise;
}

export function computeConfidenceDelta(state: CountryState, externalShock: number = 0): number {
  // Tier-based resilience: harder countries have built-in resistance to confidence collapse
  const tierResilience: Record<string, number> = {
    hyperpuissance: 1.0,
    puissance: 0.85,
    emergent: 0.65,
    petit_etat: 0.5,
  };
  const r = tierResilience[state.tier] ?? 1.0;

  const inflationPenalty = state.inflation > 5 ? -(state.inflation - 5) * 0.8 * r : 0;
  const unemploymentPenalty = state.unemployment > 8 ? -(state.unemployment - 8) * 0.6 * r : 0;
  const debtPenalty = state.debtRatio > 100 ? -(state.debtRatio - 100) * 0.1 * r : 0;
  const ratingBonus = getRatingScore(state.creditRating) > 12 ? 1.5 : 0;
  const noise = (Math.random() - 0.5) * 2;
  const total = inflationPenalty + unemploymentPenalty + debtPenalty + ratingBonus + externalShock + noise;
  // Resilience floor: confidence cannot collapse by more than 6 points per quarter
  // from structural pressures — sustained mismanagement is needed, not one bad quarter.
  return Math.max(total, -6);
}

export function computeDebtDelta(state: CountryState, primaryBalance: number): number {
  const rawSnowball = (state.debtRatio * (state.interestRate - state.gdpGrowth)) / 100;
  // Cap snowball at 8% per quarter for emergent, 5% for petit_etat
  const maxSnowball = state.tier === 'petit_etat' ? 5 : state.tier === 'emergent' ? 8 : Infinity;
  const snowball = Math.min(rawSnowball, maxSnowball);
  const primaryEffect = -primaryBalance;
  const ratingEffect =
    state.tier !== 'hyperpuissance' && getRatingScore(state.creditRating) < 8
      ? state.debtRatio * 0.02
      : 0;
  return snowball + primaryEffect + ratingEffect;
}

export function computeCreditRating(state: CountryState): CreditRating {
  const score =
    (100 - state.debtRatio) * 0.3 +
    state.confidence * 0.25 +
    (10 - Math.min(25, Math.max(0, state.inflation - 2))) * 0.2 +
    (state.reserves / (state.gdp * 0.1)) * 0.15 +
    (10 - state.unemployment) * 0.1;

  if (score > 85) return 'AAA';
  if (score > 78) return 'AA+';
  if (score > 72) return 'AA';
  if (score > 66) return 'AA-';
  if (score > 60) return 'A+';
  if (score > 55) return 'A';
  if (score > 50) return 'A-';
  if (score > 45) return 'BBB+';
  if (score > 40) return 'BBB';
  if (score > 35) return 'BBB-';
  if (score > 30) return 'BB+';
  if (score > 25) return 'BB';
  if (score > 20) return 'BB-';
  if (score > 15) return 'B+';
  if (score > 10) return 'B';
  if (score > 5) return 'CCC';
  if (score > 2) return 'CC';
  if (score > 0) return 'C';
  return 'D';
}

export function getRatingScore(rating: CreditRating): number {
  const scores: Record<CreditRating, number> = {
    AAA: 18,
    'AA+': 17,
    AA: 16,
    'AA-': 15,
    'A+': 14,
    A: 13,
    'A-': 12,
    'BBB+': 11,
    BBB: 10,
    'BBB-': 9,
    'BB+': 8,
    BB: 7,
    'BB-': 6,
    'B+': 5,
    B: 4,
    'B-': 3,
    CCC: 2,
    CC: 1,
    C: 1,
    D: 0,
  };
  return scores[rating];
}

export function downgradeCreditRating(rating: CreditRating, levels: number): CreditRating {
  const ladder: CreditRating[] = [
    'AAA','AA+','AA','AA-','A+','A','A-',
    'BBB+','BBB','BBB-','BB+','BB','BB-',
    'B+','B','B-','CCC','CC','C','D',
  ];
  const idx = ladder.indexOf(rating);
  const newIdx = Math.min(ladder.length - 1, idx + levels);
  return ladder[newIdx];
}

export function applyEffects(
  state: CountryState,
  effects: Partial<Record<keyof CountryState, number>>
): CountryState {
  const next = { ...state };
  for (const [key, value] of Object.entries(effects)) {
    if (typeof value === 'number' && typeof (next as any)[key] === 'number') {
      (next as any)[key] = (next as any)[key] + value;
    }
  }
  return next;
}

export function applyQuarterEnd(state: CountryState, externalShock: number = 0): CountryState {
  const moneyGrowth = 0;
  const primaryBalance = state.gdpGrowth * 0.1 - 3;
  const inflationDelta = computeInflationDelta(state, moneyGrowth);
  const unemploymentDelta = computeUnemploymentDelta(state);
  const confidenceDelta = computeConfidenceDelta(state, externalShock);
  const debtDelta = computeDebtDelta(state, primaryBalance);

  const next: CountryState = {
    ...state,
    inflation: clamp(state.inflation + inflationDelta, 0, 200),
    unemployment: clamp(state.unemployment + unemploymentDelta, 0, 50),
    confidence: clamp(state.confidence + confidenceDelta, 0, 100),
    debtRatio: clamp(state.debtRatio + debtDelta, 0, 500),
  };

  next.creditRating = computeCreditRating(next);

  if (next.tier !== 'hyperpuissance') {
    const ratingPremium = Math.max(0, (10 - getRatingScore(next.creditRating)) * 0.3);
    // Emergent/petit_etat already have high rates — slow down escalation
    const rateIncreaseCap = next.tier === 'petit_etat' ? 0.5 : next.tier === 'emergent' ? 1.0 : 2.0;
    next.interestRate = clamp(next.interestRate + Math.min(ratingPremium * 0.1, rateIncreaseCap), 0, 150);
  }

  return next;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}
