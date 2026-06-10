import { CountryId, CountryState } from './types';

export interface CountryTrait {
  id: string;
  name: string;
  description: string;
  countryId: CountryId;
}

// Trait definitions (for display)
export const COUNTRY_TRAITS: Record<CountryId, CountryTrait[]> = {
  solaris: [
    { id: 'hegemonie_financiere', name: 'Hégémonie financière', description: 'Si croissance > 2%, les autres pays perdent -0.1% de croissance (fuite des cerveaux)', countryId: 'solaris' },
    { id: 'reserve_mondiale', name: 'Réserve mondiale', description: 'La dette croît 20% moins vite', countryId: 'solaris' },
  ],
  nexara: [
    { id: 'empire_manufacturier', name: 'Empire manufacturier', description: 'Le chômage est plafonné à 8% max', countryId: 'nexara' },
    { id: 'influence_commerciale', name: 'Influence commerciale', description: 'Chaque accord commercial donne +0.5% au lieu de +0.3%', countryId: 'nexara' },
  ],
  verdania: [
    { id: 'stabilite_verte', name: 'Stabilité verte', description: "L'inflation est toujours -0.5% plus basse (économie verte)", countryId: 'verdania' },
    { id: 'ressources_naturelles', name: 'Ressources naturelles', description: 'Chaque territoire donne +0.1% de croissance du PIB', countryId: 'verdania' },
  ],
  ostaris: [
    { id: 'economie_de_guerre', name: 'Économie de guerre', description: 'La force militaire croît de +2/tour automatiquement', countryId: 'ostaris' },
    { id: 'instabilite_chronique', name: 'Instabilité chronique', description: 'Tous les 3 tours, un événement négatif aléatoire se déclenche', countryId: 'ostaris' },
  ],
  auron: [
    { id: 'paradis_fiscal', name: 'Paradis fiscal', description: 'Bonus finance +15% mais confiance -5 si dette > 60%', countryId: 'auron' },
    { id: 'resilience_insulaire', name: 'Résilience insulaire', description: 'Les effets de propagation externe sont réduits de 50%', countryId: 'auron' },
  ],
  ketara: [
    { id: 'richesse_miniere', name: 'Richesse minière', description: 'Si 2+ territoires minéraux, croissance +0.5%/tour', countryId: 'ketara' },
    { id: 'dependance_matieres', name: 'Dépendance aux matières premières', description: "Si le marché de l'énergie chute > 10%, croissance -1.5%", countryId: 'ketara' },
  ],
  xynara: [
    { id: 'diplomatie_technologique', name: 'Diplomatie technologique', description: 'Chaque projet complété donne +2 capital diplomatique', countryId: 'xynara' },
    { id: 'bloc_commercial', name: 'Bloc commercial', description: 'Les bonus d\'alliance sont doublés', countryId: 'xynara' },
  ],
  lumeria: [
    { id: 'nation_commercante', name: 'Nation commerçante', description: 'Chaque tour sans sanctions/embargos donne +0.2% de croissance', countryId: 'lumeria' },
    { id: 'fragilite_geopolitique', name: 'Fragilité géopolitique', description: 'Si 2+ pays ont des relations hostiles, confiance -5/tour', countryId: 'lumeria' },
  ],
};

export interface TraitApplicationResult {
  countries: Record<CountryId, CountryState>;
  instabiliteChroniqueFires: boolean;
}

export function applyCountryTraits(
  countries: Record<CountryId, CountryState>,
  playerCountry: CountryId,
  territories: Record<string, { resource: string; controlledBy: CountryId }>,
  markets: { energyIndex: number; prevEnergyIndex?: number },
  activeSanctions: { countryId: CountryId }[],
  activeEmbargoes: { countryId: CountryId }[],
  diplomaticRelations: { countryId: CountryId; status: string }[],
  turn: number,
): TraitApplicationResult {
  let c = { ...countries };
  let instabiliteChroniqueFires = false;

  // --- Solaris (Solara Prime) traits ---
  const solaris = { ...c['solaris'] };
  // Hégémonie financière: if gdpGrowth > 2%, all other countries get -0.1% gdpGrowth
  if (solaris.gdpGrowth > 2) {
    for (const id of Object.keys(c) as CountryId[]) {
      if (id !== 'solaris') {
        c[id] = { ...c[id], gdpGrowth: c[id].gdpGrowth - 0.1 };
      }
    }
  }
  // Réserve mondiale: debtRatio grows 20% slower (we reduce any growth by 20%)
  // Applied as a cap: if debtRatio grew, reduce growth by 20% (handled by clamping)
  // We apply a small persistent reduction
  c['solaris'] = { ...solaris, debtRatio: solaris.debtRatio * 0.998 }; // subtle 0.2% reduction per turn

  // --- Nexara traits ---
  const nexara = { ...c['nexara'] };
  // Empire manufacturier: unemployment capped at 8%
  c['nexara'] = { ...nexara, unemployment: Math.min(8, nexara.unemployment) };

  // --- Verdania traits ---
  const verdania = { ...c['verdania'] };
  // Stabilité verte: inflation -0.5%
  let verdaniaInflation = Math.max(0, verdania.inflation - 0.5);
  // Ressources naturelles: +0.1% gdpGrowth per territory
  const verdaniaTerritories = Object.values(territories).filter(t => t.controlledBy === 'verdania').length;
  const verdaniaGrowthBonus = verdaniaTerritories * 0.1;
  c['verdania'] = { ...verdania, inflation: verdaniaInflation, gdpGrowth: verdania.gdpGrowth + verdaniaGrowthBonus };

  // --- Ostaris traits ---
  const ostaris = { ...c['ostaris'] };
  // Économie de guerre: militaryStrength +2/turn
  let ostarisMilitary = Math.min(100, ostaris.militaryStrength + 2);
  // Instabilité chronique: every 3 turns fire a negative event
  if (turn % 3 === 0) {
    instabiliteChroniqueFires = true;
  }
  c['ostaris'] = { ...ostaris, militaryStrength: ostarisMilitary };

  // --- Auron traits ---
  const auron = { ...c['auron'] };
  // Paradis fiscal: if debtRatio > 60, confidence -5
  let auronConfidence = auron.confidence;
  if (auron.debtRatio > 60) {
    auronConfidence = Math.max(0, auronConfidence - 5);
  }
  // Résilience insulaire: handled in propagation (we apply a small gdpGrowth boost here as proxy)
  c['auron'] = { ...auron, confidence: auronConfidence };

  // --- Ketara (Ket'ara) traits ---
  const ketara = { ...c['ketara'] };
  // Richesse minière: if owns >= 2 mineral territories, gdpGrowth +0.5%
  const ketaraMineralTerritories = Object.values(territories).filter(
    t => t.controlledBy === 'ketara' && t.resource === 'minerals'
  ).length;
  let ketaraGrowthBonus = ketaraMineralTerritories >= 2 ? 0.5 : 0;
  // Dépendance aux matières premières: if energy market drops > 10%, gdpGrowth -1.5%
  if (markets.prevEnergyIndex !== undefined && markets.energyIndex < markets.prevEnergyIndex * 0.9) {
    ketaraGrowthBonus -= 1.5;
  }
  c['ketara'] = { ...ketara, gdpGrowth: ketara.gdpGrowth + ketaraGrowthBonus };

  // --- Xynara traits ---
  // Diplomatie technologique: +2 cap per completed project handled in store
  // Bloc commercial: alliance bonuses doubled - handled in alliance application
  // (no per-turn country state changes needed here beyond what's in the store)

  // --- Lumeria traits ---
  const lumeria = { ...c['lumeria'] };
  // Nation commerçante: no sanctions/embargoes on Lumeria this turn -> +0.2% gdpGrowth
  const lumeriaSanctioned = activeSanctions.some(s => s.countryId === 'lumeria') ||
    activeEmbargoes.some(e => e.countryId === 'lumeria');
  let lumeriaGrowthBonus = lumeriaSanctioned ? 0 : 0.2;
  // Fragilité géopolitique: if 2+ countries have hostile relations -> confidence -5
  const hostileCount = diplomaticRelations.filter(r => r.status === 'hostile').length;
  let lumeriaConfidence = lumeria.confidence;
  if (hostileCount >= 2) {
    lumeriaConfidence = Math.max(0, lumeriaConfidence - 5);
  }
  c['lumeria'] = { ...lumeria, gdpGrowth: lumeria.gdpGrowth + lumeriaGrowthBonus, confidence: lumeriaConfidence };

  return { countries: c, instabiliteChroniqueFires };
}
