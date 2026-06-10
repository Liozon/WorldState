import { Alliance, CountryId, CountryState } from './types';

// Starting alliances based on relations
export const INITIAL_ALLIANCES: Alliance[] = [
  {
    id: 'northern_pact',
    name: 'Pacte du Nord',
    members: ['solaris', 'xynara'],
    type: 'both',
    bonuses: { tradeBonus: 0.2, defenseBonus: 5, confidenceBonus: 2 },
  },
  {
    id: 'eastern_bloc',
    name: 'Bloc Oriental',
    members: ['nexara', 'lumeria'],
    type: 'economic',
    bonuses: { tradeBonus: 0.3, defenseBonus: 3, confidenceBonus: 1 },
  },
];

export function getAllianceForCountry(alliances: Alliance[], countryId: CountryId): Alliance | null {
  return alliances.find(a => a.members.includes(countryId)) ?? null;
}

export function applyAllianceBonuses(
  countries: Record<CountryId, CountryState>,
  alliances: Alliance[]
): Record<CountryId, CountryState> {
  const updated = { ...countries };
  for (const alliance of alliances) {
    const memberCount = alliance.members.length;
    for (const memberId of alliance.members) {
      const country = { ...updated[memberId] };
      country.gdpGrowth = country.gdpGrowth + alliance.bonuses.tradeBonus * (memberCount - 1);
      country.militaryStrength = Math.min(100, country.militaryStrength + alliance.bonuses.defenseBonus);
      country.confidence = Math.min(100, country.confidence + alliance.bonuses.confidenceBonus);
      updated[memberId] = country;
    }
  }
  return updated;
}

export function canJoinAlliance(
  alliance: Alliance,
  countryId: CountryId,
  countries: Record<CountryId, CountryState>
): { canJoin: boolean; reason?: string } {
  if (alliance.members.includes(countryId)) {
    return { canJoin: false, reason: 'Déjà membre' };
  }
  // Check relations with existing members
  const player = countries[countryId];
  for (const memberId of alliance.members) {
    const relation = player.relations[memberId] ?? 0;
    if (relation < -20) {
      return { canJoin: false, reason: `Relations trop négatives avec ${memberId}` };
    }
  }
  return { canJoin: true };
}
