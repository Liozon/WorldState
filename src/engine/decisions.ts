import { Decision } from './types';

export const DECISIONS: Decision[] = [
  // ── MONETARY ──────────────────────────────────────────────────────────
  {
    id: 'print_moderate',
    category: 'monetary',
    label: 'Impression monétaire modérée',
    description: 'Augmenter légèrement la masse monétaire pour stimuler la croissance et réduire le chômage.',
    risk: 'modere',
    delayTurns: 2,
    immediateEffects: { moneySupply: 5, unemployment: -0.3, gdpGrowth: 0.3 },
    delayedEffects: { inflation: 0.8 },
    conditionalEffects: [
      {
        condition: (s) => s.inflation > 8,
        effects: { inflation: 1.5 },
        label: '⚠️ Si inflation > 8 % : surchauffe inflationniste (+1.5 %)',
      },
    ],
  },
  {
    id: 'print_massive',
    category: 'monetary',
    label: 'Planche à billets massive',
    description: 'Injection massive de liquidités. Risque inflationniste élevé mais relance immédiate.',
    risk: 'critique',
    delayTurns: 2,
    immediateEffects: { moneySupply: 20, unemployment: -0.9, gdpGrowth: 0.8 },
    delayedEffects: { inflation: 3.5, confidence: -6 },
    conditionalEffects: [
      {
        condition: (s) => s.confidence < 40,
        effects: { inflation: 6 },
        label: '⚠️ Si confiance < 40 : spirale inflationniste (+6 %)',
      },
    ],
  },
  {
    id: 'monetary_tight',
    category: 'monetary',
    label: 'Rigueur monétaire',
    description: 'Réduire la masse monétaire pour ancrer les anticipations inflationnistes.',
    risk: 'modere',
    delayTurns: 1,
    immediateEffects: { moneySupply: -5, inflation: -0.5 },
    delayedEffects: { unemployment: 0.5, gdpGrowth: -0.4 },
  },
  {
    id: 'currency_peg',
    category: 'monetary',
    label: 'Ancrage de change',
    description: 'Arrimer la monnaie à une devise forte pour stabiliser l\'inflation et la confiance.',
    risk: 'eleve',
    delayTurns: 0,
    immediateEffects: { confidence: 8, inflation: -1.2, reserves: -15 },
    delayedEffects: {},
  },

  // ── FISCAL ────────────────────────────────────────────────────────────
  {
    id: 'tax_raise',
    category: 'fiscal',
    label: 'Hausse des impôts',
    description: 'Augmenter la pression fiscale pour réduire le déficit budgétaire.',
    risk: 'modere',
    delayTurns: 1,
    immediateEffects: { confidence: -9, popularity: -8 },
    delayedEffects: { debtRatio: -4, gdpGrowth: -0.3 },
  },
  {
    id: 'tax_cut',
    category: 'fiscal',
    label: 'Baisse des impôts',
    description: 'Réduire la fiscalité pour relancer la consommation et l\'investissement.',
    risk: 'modere',
    delayTurns: 1,
    immediateEffects: { confidence: 10, popularity: 9, gdpGrowth: 0.7 },
    delayedEffects: { debtRatio: 5 },
    conditionalEffects: [
      {
        condition: (s) => s.debtRatio > 120,
        effects: { confidence: -8 },
        label: '⚠️ Si dette > 120 % : pénalité des marchés (-8 confiance)',
      },
    ],
  },
  {
    id: 'austerity_severe',
    category: 'fiscal',
    label: 'Austérité sévère',
    description: 'Programme d\'ajustement budgétaire drastique. Douloureux mais réduit la dette.',
    risk: 'critique',
    delayTurns: 1,
    immediateEffects: { confidence: -18, popularity: -20, unemployment: 2 },
    delayedEffects: { debtRatio: -10, inflation: -0.8 },
    conditionalEffects: [
      {
        condition: (s) => s.popularity < 5,
        effects: { confidence: -30, popularity: -20 },
        label: '⚠️ Si popularité < 5 : risque de révolution',
      },
    ],
  },
  {
    id: 'stimulus',
    category: 'fiscal',
    label: 'Plan de relance',
    description: 'Dépenses publiques massives pour soutenir la croissance et l\'emploi.',
    risk: 'eleve',
    delayTurns: 1,
    immediateEffects: { gdpGrowth: 1.2, unemployment: -0.8, confidence: 6 },
    delayedEffects: { debtRatio: 7, inflation: 0.9 },
    conditionalEffects: [
      {
        condition: (s) => s.debtRatio > 150,
        effects: { confidence: -10 },
        label: '⚠️ Si dette > 150 % : panique des marchés (-10 confiance)',
      },
    ],
  },

  // ── RATES ─────────────────────────────────────────────────────────────
  {
    id: 'rate_hike_strong',
    category: 'rates',
    label: 'Hausse des taux forte (+2%)',
    description: 'Resserrement monétaire agressif pour combattre l\'inflation.',
    risk: 'eleve',
    delayTurns: 2,
    immediateEffects: { interestRate: 2, confidence: 5 },
    delayedEffects: { inflation: -1.8, unemployment: 1.1, gdpGrowth: -0.9 },
    conditionalEffects: [
      {
        condition: (s) => s.interestRate > 15,
        effects: { gdpGrowth: -2.5, confidence: -12 },
        label: '⚠️ Si taux > 15 % : effondrement de l\'investissement',
      },
    ],
  },
  {
    id: 'rate_hike_mild',
    category: 'rates',
    label: 'Hausse des taux légère (+0.5%)',
    description: 'Ajustement prudent de la politique monétaire.',
    risk: 'faible',
    delayTurns: 1,
    immediateEffects: { interestRate: 0.5, confidence: 2 },
    delayedEffects: { inflation: -0.4, unemployment: 0.2 },
  },
  {
    id: 'rate_cut',
    category: 'rates',
    label: 'Baisse des taux (-1%)',
    description: 'Assouplissement monétaire pour stimuler l\'investissement et la croissance.',
    risk: 'modere',
    delayTurns: 2,
    immediateEffects: { interestRate: -1, gdpGrowth: 0.5, confidence: 4 },
    delayedEffects: { inflation: 0.9, unemployment: -0.5 },
    conditionalEffects: [
      {
        condition: (s) => s.inflation > 6,
        effects: { confidence: -8 },
        label: '⚠️ Si inflation > 6 % : perte de crédibilité (-8 confiance)',
      },
    ],
  },
  {
    id: 'rate_emergency_cut',
    category: 'rates',
    label: 'Baisse d\'urgence des taux (-3%)',
    description: 'Réponse de crise à une récession profonde. Réservé aux situations d\'urgence.',
    risk: 'critique',
    delayTurns: 2,
    immediateEffects: { interestRate: -3, gdpGrowth: 1.4, unemployment: -1.2 },
    delayedEffects: { inflation: 2.8, confidence: -12 },
    prerequisite: (s) => s.gdpGrowth < 0,
    prerequisiteLabel: 'Disponible uniquement en récession (croissance < 0%)',
  },

  // ── DIPLOMACY ─────────────────────────────────────────────────────────
  {
    id: 'imf_accept',
    category: 'diplomacy',
    label: 'Accepter l\'aide du FMI',
    description: 'Accepter un programme du FMI en échange de réformes structurelles douloureuses.',
    risk: 'eleve',
    delayTurns: 1,
    immediateEffects: { debtRatio: -15, confidence: -15, unemployment: 1.8 },
    delayedEffects: { gdpGrowth: -1.2 },
    prerequisite: (s) => s.debtRatio > 100,
    prerequisiteLabel: 'Disponible si dette/PIB > 100%',
  },
  {
    id: 'china_deal',
    category: 'diplomacy',
    label: 'Accord économique avec la Chine',
    description: 'Partenariat stratégique avec Pékin : investissements et prêts en échange d\'accès au marché.',
    risk: 'modere',
    delayTurns: 0,
    immediateEffects: { reserves: 20, gdpGrowth: 0.9 },
    delayedEffects: {},
    conditionalEffects: [
      {
        condition: (s) => s.relations['usa' as const] > 0,
        effects: { confidence: -5 },
        label: '⚠️ Peut froisser les alliés occidentaux (-5 confiance)',
      },
    ],
    blockedFor: ['usa'],
  },
  {
    id: 'trade_open',
    category: 'diplomacy',
    label: 'Ouverture commerciale',
    description: 'Réduire les barrières douanières pour stimuler les échanges internationaux.',
    risk: 'faible',
    delayTurns: 1,
    immediateEffects: { gdpGrowth: 1.3, unemployment: -0.7, confidence: 6 },
    delayedEffects: { tradeBalance: -2.1 },
  },
  {
    id: 'trade_protect',
    category: 'diplomacy',
    label: 'Protectionnisme commercial',
    description: 'Imposer des droits de douane pour protéger l\'emploi local.',
    risk: 'modere',
    delayTurns: 1,
    immediateEffects: { unemployment: -0.5, popularity: 7 },
    delayedEffects: { gdpGrowth: -0.8, inflation: 0.7 },
  },

  // ── STRUCTURAL ────────────────────────────────────────────────────────
  {
    id: 'structural_reform',
    category: 'structural',
    label: 'Réformes structurelles',
    description: 'Modernisation du marché du travail et dérégulation. Douloureux à court terme.',
    risk: 'eleve',
    delayTurns: 4,
    immediateEffects: { confidence: -5, popularity: -12 },
    delayedEffects: { gdpGrowth: 1.8, unemployment: -1.5 },
  },
  {
    id: 'debt_restructure',
    category: 'structural',
    label: 'Restructuration de la dette',
    description: 'Négocier un rééchelonnement de la dette avec les créanciers. Stigmatisant mais nécessaire.',
    risk: 'critique',
    delayTurns: 0,
    immediateEffects: { debtRatio: -25, confidence: -20, reserves: -10 },
    delayedEffects: {},
    prerequisite: (s) => s.debtRatio > 150,
    prerequisiteLabel: 'Disponible si dette/PIB > 150%',
  },
  {
    id: 'sovereign_fund',
    category: 'structural',
    label: 'Fonds souverain',
    description: 'Créer un fonds souverain pour capitaliser les excédents et renforcer les réserves.',
    risk: 'faible',
    delayTurns: 4,
    immediateEffects: { reserves: 30, confidence: 8, gdpGrowth: -0.3 },
    delayedEffects: {},
    prerequisite: (s) => s.reserves > 50,
    prerequisiteLabel: 'Disponible si réserves > 50 Md$',
  },
  {
    id: 'foreign_investment',
    category: 'structural',
    label: 'Ouverture aux investissements étrangers',
    description: 'Libéraliser les flux de capitaux étrangers pour attirer les IDE.',
    risk: 'modere',
    delayTurns: 2,
    immediateEffects: { confidence: 7, gdpGrowth: 0.6 },
    delayedEffects: { unemployment: -0.8, reserves: 15 },
    conditionalEffects: [
      {
        condition: (s) => s.inflation > 15,
        effects: { gdpGrowth: -0.8 },
        label: '⚠️ Si inflation > 15 % : les investisseurs fuient (-0.8 croissance)',
      },
    ],
  },
];

export const DECISIONS_BY_CATEGORY = DECISIONS.reduce(
  (acc, d) => {
    if (!acc[d.category]) acc[d.category] = [];
    acc[d.category].push(d);
    return acc;
  },
  {} as Record<string, Decision[]>
);
