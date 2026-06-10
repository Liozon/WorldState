import { DecisionCategory } from './types';

export type ElectionOutcome = 'triomphe' | 'victoire_etroite' | 'cohabitation' | 'defaite';

export interface ElectionResult {
  outcome: ElectionOutcome;
  votePercent: number;
  confidenceDelta: number;
  scoreDelta: number;
  diplomaticCapitalDelta: number;
  blockedCategories: DecisionCategory[];
  gameOver: boolean;
  turn: number;
}

const ALL_CATEGORIES: DecisionCategory[] = ['fiscal', 'monetary', 'structural', 'diplomacy'];

function pickTwoRandom(arr: DecisionCategory[]): DecisionCategory[] {
  const copy = [...arr];
  const first = copy.splice(Math.floor(Math.random() * copy.length), 1)[0];
  const second = copy.splice(Math.floor(Math.random() * copy.length), 1)[0];
  return [first, second];
}

export function resolveElection(popularity: number, turn: number): ElectionResult {
  // Simulate vote % = popularity ± small noise clamped 0-100
  const noise = (Math.random() - 0.5) * 10;
  const votePercent = Math.min(100, Math.max(0, popularity + noise));

  if (popularity >= 55) {
    return {
      outcome: 'triomphe',
      votePercent,
      confidenceDelta: 10,
      scoreDelta: 150,
      diplomaticCapitalDelta: 1,
      blockedCategories: [],
      gameOver: false,
      turn,
    };
  } else if (popularity >= 40) {
    return {
      outcome: 'victoire_etroite',
      votePercent,
      confidenceDelta: 3,
      scoreDelta: 50,
      diplomaticCapitalDelta: 0,
      blockedCategories: [],
      gameOver: false,
      turn,
    };
  } else if (popularity >= 25) {
    return {
      outcome: 'cohabitation',
      votePercent,
      confidenceDelta: -5,
      scoreDelta: -50,
      diplomaticCapitalDelta: 0,
      blockedCategories: pickTwoRandom(ALL_CATEGORIES),
      gameOver: false,
      turn,
    };
  } else {
    // < 25 — defeat; only fatal from turn 16+
    if (turn >= 16) {
      return {
        outcome: 'defaite',
        votePercent,
        confidenceDelta: -10,
        scoreDelta: -100,
        diplomaticCapitalDelta: 0,
        blockedCategories: [],
        gameOver: true,
        turn,
      };
    } else {
      return {
        outcome: 'cohabitation',
        votePercent,
        confidenceDelta: -5,
        scoreDelta: -50,
        diplomaticCapitalDelta: 0,
        blockedCategories: pickTwoRandom(ALL_CATEGORIES),
        gameOver: false,
        turn,
      };
    }
  }
}
