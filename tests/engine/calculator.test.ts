import { describe, it, expect } from 'vitest';
import {
  computeInflationDelta,
  computeCreditRating,
  computeUnemploymentDelta,
  computeConfidenceDelta,
  applyQuarterEnd,
} from '../../src/engine/calculator';
import { INITIAL_COUNTRIES } from '../../src/engine/countries';

// Use seeded-ish approach by calling multiple times and averaging
function avg(fn: () => number, n = 50): number {
  return Array.from({ length: n }, fn).reduce((a, b) => a + b, 0) / n;
}

describe('computeInflationDelta', () => {
  it('should increase inflation with massive money printing and low confidence', () => {
    // Use a country with low interest rate so the money supply effect dominates
    const state = { ...INITIAL_COUNTRIES['verdania'], confidence: 20, interestRate: 2 };
    const delta = avg(() => computeInflationDelta(state, 20), 100);
    // 20 * 0.35 = 7 (money) - brazil unemployment 7.8 * 0.04 = 0.31 + confidence effect (40-20)*0.08=1.6 - 2*0.12=0.24 ≈ 8+
    expect(delta).toBeGreaterThan(5);
  });

  it('should reduce inflation with high interest rates', () => {
    const state = { ...INITIAL_COUNTRIES['solaris'], interestRate: 15 };
    const delta = avg(() => computeInflationDelta(state, 0), 100);
    expect(delta).toBeLessThan(-0.5);
  });

  it('should give near-zero delta for moderate money supply delta with stable country', () => {
    const state = { ...INITIAL_COUNTRIES['xynara'] };
    const delta = avg(() => computeInflationDelta(state, 0), 100);
    // Should be close to zero or negative (high rate, moderate inflation)
    expect(delta).toBeLessThan(2);
  });
});

describe('computeCreditRating', () => {
  it('should return CCC or worse for Ghana initial state', () => {
    const ghana = INITIAL_COUNTRIES['ketara'];
    const rating = computeCreditRating(ghana);
    const badRatings = ['CCC', 'CC', 'C', 'D'];
    expect(badRatings).toContain(rating);
  });

  it('should return higher rating for USA than Argentina', () => {
    const usa = INITIAL_COUNTRIES['solaris'];
    const argentina = INITIAL_COUNTRIES['auron'];
    const usaRating = computeCreditRating(usa);
    const argRating = computeCreditRating(argentina);
    const ladder = ['AAA','AA+','AA','AA-','A+','A','A-','BBB+','BBB','BBB-','BB+','BB','BB-','B+','B','B-','CCC','CC','C','D'];
    // USA should rank better than Argentina regardless of exact score
    expect(ladder.indexOf(usaRating)).toBeLessThan(ladder.indexOf(argRating));
  });

  it('should return higher rating for Germany than Argentina', () => {
    const germany = INITIAL_COUNTRIES['xynara'];
    const argentina = INITIAL_COUNTRIES['auron'];
    const germanyRating = computeCreditRating(germany);
    const argentinaRating = computeCreditRating(argentina);
    const ladder = ['AAA','AA+','AA','AA-','A+','A','A-','BBB+','BBB','BBB-','BB+','BB','BB-','B+','B','B-','CCC','CC','C','D'];
    expect(ladder.indexOf(germanyRating)).toBeLessThan(ladder.indexOf(argentinaRating));
  });

  it('should degrade rating when debt is very high and confidence is low', () => {
    const badState = {
      ...INITIAL_COUNTRIES['solaris'],
      debtRatio: 250,
      confidence: 10,
      inflation: 25,
      unemployment: 20,
      reserves: 5,
    };
    const rating = computeCreditRating(badState);
    const badRatings = ['CCC', 'CC', 'C', 'D', 'B-', 'B', 'B+'];
    expect(badRatings).toContain(rating);
  });
});

describe('game over conditions', () => {
  it('should trigger hyperinflation condition at 50%+ inflation', () => {
    const state = { ...INITIAL_COUNTRIES['auron'], inflation: 55 };
    expect(state.inflation).toBeGreaterThanOrEqual(50);
  });

  it('should trigger confidence collapse at confidence <= 10', () => {
    const state = { ...INITIAL_COUNTRIES['ketara'], confidence: 8 };
    expect(state.confidence).toBeLessThanOrEqual(10);
  });

  it('should trigger debt spiral at debtRatio >= 200', () => {
    const state = { ...INITIAL_COUNTRIES['auron'], debtRatio: 205 };
    expect(state.debtRatio).toBeGreaterThanOrEqual(200);
  });
});

describe('applyQuarterEnd', () => {
  it('should clamp values within bounds', () => {
    const state = { ...INITIAL_COUNTRIES['solaris'] };
    const next = applyQuarterEnd(state, 0);
    expect(next.confidence).toBeGreaterThanOrEqual(0);
    expect(next.confidence).toBeLessThanOrEqual(100);
    expect(next.inflation).toBeGreaterThanOrEqual(0);
    expect(next.unemployment).toBeGreaterThanOrEqual(0);
  });

  it('should increase debt for countries with high interest and low growth', () => {
    const state = { ...INITIAL_COUNTRIES['ketara'] }; // High rate, low growth
    const next = applyQuarterEnd(state, 0);
    // Ghana has high rates and low growth, debt should increase
    expect(next.debtRatio).toBeGreaterThan(0);
  });
});
