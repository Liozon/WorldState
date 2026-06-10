import { describe, it, expect } from 'vitest';
import { propagateEventEffects, getPropagationMultiplier } from '../../src/engine/propagation';
import { INITIAL_COUNTRIES } from '../../src/engine/countries';
import { WorldEvent } from '../../src/engine/types';

const SOLARIS_SHOCK_EVENT: WorldEvent = {
  id: 'test_solaris_shock',
  title: 'Solaris Shock',
  description: 'Test event',
  lesson: 'Test',
  probability: 1,
  cooldownTurns: 0,
  effects: {
    solaris: { gdpGrowth: -10, confidence: -30 },
  },
};

describe('propagation matrix', () => {
  it('Solaris shock should propagate to Ketara more than Ketara affects Solaris', () => {
    const solarisToKetara = getPropagationMultiplier('solaris', 'ketara');
    const ketaraToSolaris = getPropagationMultiplier('ketara', 'solaris');

    expect(solarisToKetara).toBeGreaterThan(ketaraToSolaris);
    expect(solarisToKetara / ketaraToSolaris).toBeGreaterThan(30); // Asymmetry > 30x
  });

  it('Solaris should have high influence on other major economies', () => {
    const solarisToXynara = getPropagationMultiplier('solaris', 'xynara');
    const solarisToNexara = getPropagationMultiplier('solaris', 'nexara');

    expect(solarisToXynara).toBeGreaterThan(0.5);
    expect(solarisToNexara).toBeGreaterThan(0.4);
  });

  it('should propagate Solaris shock effects to other countries', () => {
    const countries = JSON.parse(JSON.stringify(INITIAL_COUNTRIES));
    const updated = propagateEventEffects(countries, SOLARIS_SHOCK_EVENT);

    // Solaris should be directly affected
    expect(updated['solaris'].gdpGrowth).toBeLessThan(INITIAL_COUNTRIES['solaris'].gdpGrowth);

    // Xynara and Nexara should also be affected (high multipliers)
    expect(updated['xynara'].confidence).toBeLessThan(INITIAL_COUNTRIES['xynara'].confidence);
    expect(updated['nexara'].confidence).toBeLessThan(INITIAL_COUNTRIES['nexara'].confidence);
  });

  it('Ketara shock should have minimal effect on Solaris', () => {
    const KETARA_SHOCK: WorldEvent = {
      id: 'test_ketara_shock',
      title: 'Ketara Shock',
      description: 'Test',
      lesson: 'Test',
      probability: 1,
      cooldownTurns: 0,
      effects: {
        ketara: { gdpGrowth: -10, confidence: -30 },
      },
    };

    const countries = JSON.parse(JSON.stringify(INITIAL_COUNTRIES));
    const updated = propagateEventEffects(countries, KETARA_SHOCK);

    // Ketara directly affected
    expect(updated['ketara'].gdpGrowth).toBeLessThan(INITIAL_COUNTRIES['ketara'].gdpGrowth);

    // Solaris should be barely affected (tiny multiplier)
    const solarisConfidenceDiff = INITIAL_COUNTRIES['solaris'].confidence - updated['solaris'].confidence;
    const ketaraConfidenceDiff = INITIAL_COUNTRIES['ketara'].confidence - updated['ketara'].confidence;

    // Ketara's effect on Solaris should be much smaller
    expect(ketaraConfidenceDiff).toBeGreaterThan(solarisConfidenceDiff * 5);
  });

  it('propagation multipliers should be asymmetric: large countries affect small ones more', () => {
    // Nexara to Ketara should be larger than Ketara to Nexara
    const nexaraToKetara = getPropagationMultiplier('nexara', 'ketara');
    const ketaraToNexara = getPropagationMultiplier('ketara', 'nexara');
    expect(nexaraToKetara).toBeGreaterThan(ketaraToNexara);
  });
});
