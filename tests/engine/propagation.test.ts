import { describe, it, expect } from 'vitest';
import { propagateEventEffects, getPropagationMultiplier } from '../../src/engine/propagation';
import { INITIAL_COUNTRIES } from '../../src/engine/countries';
import { WorldEvent } from '../../src/engine/types';

const USA_SHOCK_EVENT: WorldEvent = {
  id: 'test_usa_shock',
  title: 'USA Shock',
  description: 'Test event',
  lesson: 'Test',
  probability: 1,
  cooldownTurns: 0,
  effects: {
    usa: { gdpGrowth: -10, confidence: -30 },
  },
};

describe('propagation matrix', () => {
  it('USA shock should propagate to Ghana more than Ghana affects USA', () => {
    const usaToGhana = getPropagationMultiplier('usa', 'ghana');
    const ghanaToUsa = getPropagationMultiplier('ghana', 'usa');

    expect(usaToGhana).toBeGreaterThan(ghanaToUsa);
    expect(usaToGhana / ghanaToUsa).toBeGreaterThan(30); // Asymmetry > 30x
  });

  it('USA should have high influence on other major economies', () => {
    const usaToGermany = getPropagationMultiplier('usa', 'germany');
    const usaToChina = getPropagationMultiplier('usa', 'china');

    expect(usaToGermany).toBeGreaterThan(0.5);
    expect(usaToChina).toBeGreaterThan(0.4);
  });

  it('should propagate USA shock effects to other countries', () => {
    const countries = JSON.parse(JSON.stringify(INITIAL_COUNTRIES));
    const updated = propagateEventEffects(countries, USA_SHOCK_EVENT);

    // USA should be directly affected
    expect(updated['usa'].gdpGrowth).toBeLessThan(INITIAL_COUNTRIES['usa'].gdpGrowth);

    // Germany and China should also be affected (high multipliers)
    expect(updated['germany'].confidence).toBeLessThan(INITIAL_COUNTRIES['germany'].confidence);
    expect(updated['china'].confidence).toBeLessThan(INITIAL_COUNTRIES['china'].confidence);
  });

  it('Ghana shock should have minimal effect on USA', () => {
    const GHANA_SHOCK: WorldEvent = {
      id: 'test_ghana_shock',
      title: 'Ghana Shock',
      description: 'Test',
      lesson: 'Test',
      probability: 1,
      cooldownTurns: 0,
      effects: {
        ghana: { gdpGrowth: -10, confidence: -30 },
      },
    };

    const countries = JSON.parse(JSON.stringify(INITIAL_COUNTRIES));
    const updated = propagateEventEffects(countries, GHANA_SHOCK);

    // Ghana directly affected
    expect(updated['ghana'].gdpGrowth).toBeLessThan(INITIAL_COUNTRIES['ghana'].gdpGrowth);

    // USA should be barely affected (tiny multiplier)
    const usaConfidenceDiff = INITIAL_COUNTRIES['usa'].confidence - updated['usa'].confidence;
    const ghanaConfidenceDiff = INITIAL_COUNTRIES['ghana'].confidence - updated['ghana'].confidence;

    // Ghana's effect on USA should be much smaller
    expect(ghanaConfidenceDiff).toBeGreaterThan(usaConfidenceDiff * 5);
  });

  it('propagation multipliers should be asymmetric: large countries affect small ones more', () => {
    // China to Ghana should be larger than Ghana to China
    const chinaToGhana = getPropagationMultiplier('china', 'ghana');
    const ghanaToChina = getPropagationMultiplier('ghana', 'china');
    expect(chinaToGhana).toBeGreaterThan(ghanaToChina);
  });
});
