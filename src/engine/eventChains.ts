import { CountryId, WorldEvent } from './types';

export interface ChainEvent {
  id: string;
  title: string;
  description: string;
  lesson: string;
  effects: Partial<Record<CountryId, Partial<Record<string, number>>>>;
  choices?: WorldEvent['choices'];
  isChainEvent: true;
  chainBadge: string;
}

export interface PendingChainEvent {
  eventId: string;
  fireOnTurn: number;
  sourceEventId?: string;
}

// Chain event definitions
export const CHAIN_EVENTS: ChainEvent[] = [
  {
    id: 'capital_flight_chain',
    title: 'Fuite des capitaux',
    description: 'Suite à la crise financière, les investisseurs fuient vers des valeurs refuges. La confiance s\'effondre.',
    lesson: 'Les crises financières engendrent des sorties de capitaux massives qui amplifient la récession.',
    isChainEvent: true,
    chainBadge: 'Contagion financière',
    effects: {
      solaris: { confidence: -8, reserves: -10 },
      xynara: { confidence: -6, reserves: -8 },
      nexara: { confidence: -5 },
      verdania: { confidence: -12, reserves: -15, inflation: 3 },
      lumeria: { confidence: -10, reserves: -12 },
      ostaris: { confidence: -15, reserves: -20, inflation: 5 },
      auron: { confidence: -18, reserves: -15, inflation: 10 },
      ketara: { confidence: -14, reserves: -12, inflation: 6 },
    },
  },
  {
    id: 'general_strike',
    title: 'Grève générale',
    description: 'Face à l\'inflation galopante, les travailleurs déclenchent une grève générale nationale. L\'économie est paralysée.',
    lesson: 'L\'inflation érode le pouvoir d\'achat et peut déclencher des mouvements sociaux majeurs.',
    isChainEvent: true,
    chainBadge: 'Spirale inflationniste',
    effects: {
      // Applied to the specific country with high inflation, not predefined
      solaris: { unemployment: 2, gdpGrowth: -1, popularity: -8 },
      nexara: { unemployment: 2, gdpGrowth: -1, popularity: -8 },
      verdania: { unemployment: 3, gdpGrowth: -1.5, popularity: -10 },
      xynara: { unemployment: 2, gdpGrowth: -0.8, popularity: -6 },
      lumeria: { unemployment: 3, gdpGrowth: -1.5, popularity: -10 },
      ostaris: { unemployment: 4, gdpGrowth: -2, popularity: -12 },
      auron: { unemployment: 5, gdpGrowth: -2, popularity: -15 },
      ketara: { unemployment: 4, gdpGrowth: -2, popularity: -12 },
    },
  },
  {
    id: 'arms_race',
    title: 'Course aux armements',
    description: 'La montée des tensions militaires pousse tous les pays à augmenter leurs dépenses de défense.',
    lesson: 'Les courses aux armements détournent des ressources productives et amplifient les tensions géopolitiques.',
    isChainEvent: true,
    chainBadge: 'Escalade militaire',
    effects: {
      solaris: { militaryBudget: 0.2, debtRatio: 1 },
      nexara: { militaryBudget: 0.2, debtRatio: 1 },
      verdania: { militaryBudget: 0.2, debtRatio: 1 },
      xynara: { militaryBudget: 0.2, debtRatio: 1 },
      lumeria: { militaryBudget: 0.2, debtRatio: 1 },
      ostaris: { militaryBudget: 0.2, debtRatio: 1 },
      auron: { militaryBudget: 0.2, debtRatio: 1 },
      ketara: { militaryBudget: 0.2, debtRatio: 1 },
    },
  },
  {
    id: 'international_aid',
    title: 'Aide internationale',
    description: 'Suite à la catastrophe climatique, la communauté internationale lance un appel aux dons. Votre pays peut contribuer.',
    lesson: 'La coopération internationale en cas de catastrophe renforce la solidarité et l\'image diplomatique.',
    isChainEvent: true,
    chainBadge: 'Catastrophe climatique',
    effects: {},
    choices: [
      {
        id: 'aid_contribute',
        label: 'Contribuer généreusement',
        description: 'Envoyer une aide significative pour soutenir les pays touchés',
        icon: '🤝',
        effects: { debtRatio: 1.5, popularity: 6, confidence: 4 },
      },
      {
        id: 'aid_minimal',
        label: 'Contribution symbolique',
        description: 'Envoyer une aide minimale pour préserver l\'image sans trop dépenser',
        icon: '💰',
        effects: { debtRatio: 0.3, popularity: 2 },
      },
      {
        id: 'aid_decline',
        label: 'Refuser de contribuer',
        description: 'Prioriser les besoins internes plutôt que l\'aide internationale',
        icon: '🚫',
        effects: { confidence: -5, popularity: -3 },
      },
    ],
  },
  {
    id: 'talent_attraction',
    title: 'Attraction des talents',
    description: 'Le boom technologique attire des ingénieurs et entrepreneurs du monde entier dans votre pays.',
    lesson: 'L\'innovation technologique génère un effet multiplicateur en attirant les talents mondiaux.',
    isChainEvent: true,
    chainBadge: 'Boom technologique',
    effects: {
      solaris: { unemployment: -0.5, gdpGrowth: 0.3, confidence: 3 },
      nexara: { unemployment: -0.5, gdpGrowth: 0.3, confidence: 3 },
      verdania: { unemployment: -0.5, gdpGrowth: 0.3, confidence: 3 },
      xynara: { unemployment: -0.5, gdpGrowth: 0.3, confidence: 3 },
      lumeria: { unemployment: -0.5, gdpGrowth: 0.3, confidence: 3 },
      ostaris: { unemployment: -0.5, gdpGrowth: 0.3, confidence: 3 },
      auron: { unemployment: -0.5, gdpGrowth: 0.3, confidence: 3 },
      ketara: { unemployment: -0.5, gdpGrowth: 0.3, confidence: 3 },
    },
  },
];

export function getChainEventById(id: string): ChainEvent | undefined {
  return CHAIN_EVENTS.find(e => e.id === id);
}
