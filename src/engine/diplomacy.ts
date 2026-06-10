import { CountryId } from './types';

export type DiplomaticAction = 'sanction' | 'trade_deal' | 'embargo' | 'peace_offer' | 'spy_mission';

export type DiplomaticStatus = 'neutral' | 'allied' | 'friendly' | 'hostile' | 'at_war';

export interface DiplomaticRelation {
  countryId: CountryId;
  status: DiplomaticStatus;
  tradeBonus: number;
  sanctionLevel: number;
}

export interface ActiveDeal {
  countryId: CountryId;
  turnsLeft: number;
  bonus: number;
}

export interface ActiveSanction {
  countryId: CountryId;
  turnsLeft: number;
  gdpPenalty: number;
  confidencePenalty: number;
}

export interface ActiveEmbargo {
  countryId: CountryId;
  turnsLeft: number;
}

export interface SpyIntel {
  countryId: CountryId;
  turnsLeft: number;
}

export const DIPLOMATIC_ACTION_COSTS: Record<DiplomaticAction, number> = {
  sanction: 1,
  trade_deal: 2,
  embargo: 2,
  peace_offer: 1,
  spy_mission: 1,
};

export const DIPLOMATIC_ACTION_LABELS: Record<DiplomaticAction, string> = {
  sanction: 'Sanctions',
  trade_deal: 'Accord commercial',
  embargo: 'Embargo',
  peace_offer: 'Offre de paix',
  spy_mission: 'Mission espionnage',
};

export const DIPLOMATIC_STATUS_LABELS: Record<DiplomaticStatus, string> = {
  neutral: 'Neutre',
  allied: 'Allié',
  friendly: 'Amical',
  hostile: 'Hostile',
  at_war: 'En guerre',
};

export const DIPLOMATIC_STATUS_COLORS: Record<DiplomaticStatus, string> = {
  neutral: 'text-gray-400',
  allied: 'text-blue-400',
  friendly: 'text-green-400',
  hostile: 'text-orange-400',
  at_war: 'text-red-400',
};

export function getInitialRelations(playerCountry: CountryId): DiplomaticRelation[] {
  const allCountries: CountryId[] = ['solaris', 'nexara', 'verdania', 'ketara', 'xynara', 'ostaris', 'lumeria', 'auron'];
  return allCountries
    .filter(id => id !== playerCountry)
    .map(id => ({
      countryId: id,
      status: 'neutral' as DiplomaticStatus,
      tradeBonus: 0,
      sanctionLevel: 0,
    }));
}

export function peaceOfferNextStatus(current: DiplomaticStatus): DiplomaticStatus {
  switch (current) {
    case 'at_war': return 'hostile';
    case 'hostile': return 'neutral';
    case 'neutral': return 'friendly';
    case 'friendly': return 'allied';
    default: return current;
  }
}
