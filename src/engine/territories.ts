import { Territory, CountryId } from './types';

export const INITIAL_TERRITORIES: Record<string, Territory> = {
  // Solara Prime territories
  sol_silicon: {
    id: 'sol_silicon', name: 'Silicon Nexus', resource: 'tech',
    bonus: { gdpGrowth: 0.3, confidence: 1 },
    controlledBy: 'solaris', contested: false,
  },
  sol_reserve: {
    id: 'sol_reserve', name: 'Fort Knox Orbital', resource: 'finance',
    bonus: { reserves: 2, confidence: 1 },
    controlledBy: 'solaris', contested: false,
  },

  // Nexara territories
  xyn_factory: {
    id: 'xyn_factory', name: 'Manufactura Prime', resource: 'minerals',
    bonus: { gdpGrowth: 0.4, unemployment: -0.1 },
    controlledBy: 'nexara', contested: false,
  },
  xyn_energy: {
    id: 'xyn_energy', name: 'Zone Énergétique Xyn', resource: 'energy',
    bonus: { reserves: 3, inflation: -0.1 },
    controlledBy: 'nexara', contested: false,
  },

  // Verdania territories
  vel_agro: {
    id: 'vel_agro', name: 'Plaines de Verdania', resource: 'agriculture',
    bonus: { gdpGrowth: 0.2, tradeBalance: 0.5 },
    controlledBy: 'verdania', contested: false,
  },

  // Ket'ara territories
  ket_minerals: {
    id: 'ket_minerals', name: 'Mines de Ket', resource: 'minerals',
    bonus: { reserves: 1.5, gdpGrowth: 0.3 },
    controlledBy: 'ketara', contested: false,
  },

  // Xynara territories
  nor_finance: {
    id: 'nor_finance', name: 'Hub Financier Xynara', resource: 'finance',
    bonus: { confidence: 2, reserves: 1 },
    controlledBy: 'xynara', contested: false,
  },
  nor_tech: {
    id: 'nor_tech', name: 'Pôle Technologique Xynara', resource: 'tech',
    bonus: { gdpGrowth: 0.3, unemployment: -0.1 },
    controlledBy: 'xynara', contested: false,
  },

  // Ostaris territories
  ost_energy: {
    id: 'ost_energy', name: 'Corridor Énergétique', resource: 'energy',
    bonus: { tradeBalance: 1, reserves: 1 },
    controlledBy: 'ostaris', contested: false,
  },

  // Lumeria territories
  sin_agro: {
    id: 'sin_agro', name: 'Delta Agricole Lumeria', resource: 'agriculture',
    bonus: { unemployment: -0.2, gdpGrowth: 0.2 },
    controlledBy: 'lumeria', contested: false,
  },
  sin_tech: {
    id: 'sin_tech', name: 'Hub IT Lumeria', resource: 'tech',
    bonus: { gdpGrowth: 0.4, confidence: 1 },
    controlledBy: 'lumeria', contested: false,
  },

  // Auron territories
  aur_minerals: {
    id: 'aur_minerals', name: "Gisements d'Auron", resource: 'minerals',
    bonus: { reserves: 1, tradeBalance: 0.5 },
    controlledBy: 'auron', contested: false,
  },

  // Contested / neutral territories that can be acquired
  neutral_hub: {
    id: 'neutral_hub', name: 'Carrefour Commercial Galactique', resource: 'finance',
    bonus: { tradeBalance: 1.5, confidence: 2 },
    controlledBy: 'solaris', contested: true,
  },
  neutral_energy: {
    id: 'neutral_energy', name: 'Champs Énergétiques du Vide', resource: 'energy',
    bonus: { reserves: 2, inflation: -0.2 },
    controlledBy: 'nexara', contested: true,
  },
};

export function applyTerritoryBonuses(
  countries: Record<CountryId, any>,
  territories: Record<string, Territory>
): Record<CountryId, any> {
  const updated = { ...countries };
  for (const territory of Object.values(territories)) {
    const country = updated[territory.controlledBy];
    if (!country) continue;
    const next = { ...country };
    for (const [key, val] of Object.entries(territory.bonus)) {
      if (typeof val === 'number' && typeof next[key] === 'number') {
        next[key] = next[key] + val;
      }
    }
    updated[territory.controlledBy] = next;
  }
  return updated;
}

export function getTerritoryCountForCountry(territories: Record<string, Territory>, countryId: CountryId): number {
  return Object.values(territories).filter(t => t.controlledBy === countryId).length;
}
