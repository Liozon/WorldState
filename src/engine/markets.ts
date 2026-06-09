import { GlobalMarkets, CountryState, CountryId } from './types';

export function computeMarketsNextTurn(
  current: GlobalMarkets,
  countries: Record<CountryId, CountryState>
): GlobalMarkets {
  const avgInflation = Object.values(countries).reduce((s, c) => s + c.inflation, 0) / 8;
  const avgConfidence = Object.values(countries).reduce((s, c) => s + c.confidence, 0) / 8;
  const avgGrowth = Object.values(countries).reduce((s, c) => s + c.gdpGrowth, 0) / 8;
  const countriesInRecession = Object.values(countries).filter(c => c.gdpGrowth < 0).length;

  // Energy: driven by global demand + random shocks
  const energyDemand = avgGrowth * 1.2;
  const energyNoise = (Math.random() - 0.5) * 8;
  const energyDelta = energyDemand + energyNoise;
  const newEnergy = Math.max(40, Math.min(300, current.energyIndex + energyDelta));

  // Stock: driven by global confidence and growth, crashes in recession
  const stockSentiment = (avgConfidence - 50) * 0.3 + avgGrowth * 1.5;
  const recessionPenalty = countriesInRecession >= 3 ? -8 : 0;
  const stockNoise = (Math.random() - 0.5) * 6;
  const stockDelta = stockSentiment + recessionPenalty + stockNoise;
  const newStock = Math.max(20, Math.min(400, current.stockIndex + stockDelta));

  // Gold: inverse of confidence — rises when world is scared
  const fearFactor = (50 - avgConfidence) * 0.4;
  const inflationHedge = avgInflation > 5 ? (avgInflation - 5) * 0.3 : 0;
  const goldNoise = (Math.random() - 0.5) * 4;
  const goldDelta = fearFactor + inflationHedge + goldNoise;
  const newGold = Math.max(50, Math.min(500, current.goldIndex + goldDelta));

  return {
    energyIndex: newEnergy,
    stockIndex: newStock,
    goldIndex: newGold,
    energyTrend: newEnergy - current.energyIndex,
    stockTrend: newStock - current.stockIndex,
    goldTrend: newGold - current.goldIndex,
  };
}

export function applyMarketEffects(
  country: CountryState,
  markets: GlobalMarkets,
  prevMarkets: GlobalMarkets
): Partial<Record<keyof CountryState, number>> {
  const effects: Partial<Record<keyof CountryState, number>> = {};

  const energyChange = (markets.energyIndex - prevMarkets.energyIndex) / prevMarkets.energyIndex;
  const stockChange = (markets.stockIndex - prevMarkets.stockIndex) / prevMarkets.stockIndex;
  const goldChange = (markets.goldIndex - prevMarkets.goldIndex) / prevMarkets.goldIndex;

  if (country.tradeBalance < 0) {
    effects.inflation = energyChange * 3;
    effects.reserves = energyChange * -country.reserves * 0.02;
  } else {
    effects.reserves = energyChange * country.reserves * 0.04;
    effects.gdpGrowth = energyChange * 1.5;
  }

  if (stockChange < -0.05) {
    effects.confidence = stockChange * 30;
  } else if (stockChange > 0.05) {
    effects.confidence = stockChange * 15;
  }

  if (goldChange > 0.03 && country.reserves > 100) {
    effects.reserves = (effects.reserves ?? 0) + goldChange * country.reserves * 0.02;
  }

  return effects;
}
