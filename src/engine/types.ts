export interface CountryState {
  id: CountryId;
  name: string;
  flag: string;
  tier: 'hyperpuissance' | 'puissance' | 'emergent' | 'petit_etat';
  currency: string;
  population: number;
  gdp: number;
  gdpGrowth: number;
  inflation: number;
  unemployment: number;
  debtRatio: number;
  reserves: number;
  interestRate: number;
  moneySupply: number;
  tradeBalance: number;
  confidence: number;
  creditRating: CreditRating;
  popularity: number;
  relations: Record<CountryId, number>;
  militaryStrength: number;
  militaryBudget: number;
  territories: string[];
}

export type ResourceType = 'energy' | 'minerals' | 'tech' | 'agriculture' | 'finance';

export interface Territory {
  id: string;
  name: string;
  resource: ResourceType;
  bonus: Partial<Record<keyof CountryState, number>>;
  controlledBy: CountryId;
  contested: boolean;
}

export interface TurnSummary {
  turn: number;
  quarter: number;
  year: number;
  playerDeltas: {
    gdpGrowth: number;
    inflation: number;
    unemployment: number;
    debtRatio: number;
    confidence: number;
    popularity: number;
  };
  eventTitle?: string;
  chainEventTitle?: string;
  worldHeadlines: string[];
  objectivesCompleted: string[];
  projectCompleted?: string;
}

export type CountryId = 'solaris' | 'nexara' | 'verdania' | 'ketara' | 'xynara' | 'ostaris' | 'lumeria' | 'auron';

export type CreditRating =
  | 'AAA' | 'AA+' | 'AA' | 'AA-' | 'A+' | 'A' | 'A-'
  | 'BBB+' | 'BBB' | 'BBB-' | 'BB+' | 'BB' | 'BB-'
  | 'B+' | 'B' | 'B-' | 'CCC' | 'CC' | 'C' | 'D';

export interface GlobalMarkets {
  energyIndex: number;
  stockIndex: number;
  goldIndex: number;
  energyTrend: number;
  stockTrend: number;
  goldTrend: number;
}

export interface GameState {
  phase: 'select' | 'playing' | 'gameover';
  playerCountry: CountryId;
  countries: Record<CountryId, CountryState>;
  quarter: 1 | 2 | 3 | 4;
  year: number;
  turn: number;
  activeEvent: WorldEvent | null;
  pendingEffects: PendingEffect[];
  history: HistoryEntry[];
  gameOverReason: GameOverReason | null;
  lastAIReaction: AIReaction | null;
  lowPopularityStreak: number;
  snapshot: Partial<Record<CountryId, Pick<CountryState, 'gdpGrowth' | 'inflation' | 'unemployment' | 'debtRatio' | 'reserves' | 'confidence' | 'interestRate' | 'popularity'>>> | null;
  indicatorHistory: Array<{
    turn: number;
    quarter: number;
    year: number;
    gdpGrowth: number;
    inflation: number;
    unemployment: number;
    debtRatio: number;
    confidence: number;
    popularity: number;
  }>;
  markets: GlobalMarkets;
  completedObjectives: string[];
  victoryAchieved: boolean;
  score: number;
  usedDecisions: string[];
  pendingEventChoice: boolean;
  worldNews: WorldNewsItem[];
  propagationReport: PropagationEffect[];
  territories: Record<string, Territory>;
  turnSummary: TurnSummary | null;
  aiActions: Partial<Record<CountryId, string>>;
  alliances: Alliance[];
  playerAlliance: string | null;
  // Diplomacy
  diplomaticCapital: number;
  diplomaticRelations: import('./diplomacy').DiplomaticRelation[];
  activeDeals: import('./diplomacy').ActiveDeal[];
  activeSanctions: import('./diplomacy').ActiveSanction[];
  activeEmbargoes: import('./diplomacy').ActiveEmbargo[];
  spyIntel: import('./diplomacy').SpyIntel[];
  // Projects
  activeProject: { projectId: string; turnsLeft: number } | null;
  completedProjects: string[];
  // Event chains
  pendingChainEvents: import('./eventChains').PendingChainEvent[];
  activeChainEvent: import('./eventChains').ChainEvent | null;
  pendingChainEventChoice: boolean;
  // Phase & crisis system
  gamePhase: GamePhase;
  activeCrises: CrisisAlert[];
  // Difficulty & onboarding
  difficulty: Difficulty;
  expertMode: boolean;
  // Lethal threshold tracking (sustained failure required)
  consecutiveCrisisTurns: number;
  // Elections
  nextElectionTurn: number;
  cohabitation: { turnsLeft: number; blockedCategories: DecisionCategory[] } | null;
  pendingElection: import('./elections').ElectionResult | null;
  electionScoreBonus: number;
  // Reactive AI
  pendingAIProposal: AIProposal | null;
  pendingRetaliations: CountryId[];
}

export interface AIProposal {
  countryId: CountryId;
  type: 'trade_deal' | 'joint_project';
}

export interface PendingEffect {
  id: string;
  appliesAtTurn: number;
  targetCountry: CountryId;
  effects: Partial<Record<keyof CountryState, number>>;
  label: string;
}

export interface HistoryEntry {
  turn: number;
  quarter: number;
  year: number;
  type: 'decision' | 'event' | 'effect';
  label: string;
  effects: Partial<Record<keyof CountryState, number>>;
}

export type GameOverReason =
  | 'confidence_collapse'
  | 'debt_spiral'
  | 'hyperinflation'
  | 'default'
  | 'revolution'
  | 'election_lost';

export interface Decision {
  id: string;
  category: DecisionCategory;
  label: string;
  description: string;
  risk: 'faible' | 'modere' | 'eleve' | 'critique';
  delayTurns: number;
  immediateEffects: Partial<Record<keyof CountryState, number>>;
  delayedEffects: Partial<Record<keyof CountryState, number>>;
  conditionalEffects?: ConditionalEffect[];
  prerequisite?: (state: CountryState) => boolean;
  prerequisiteLabel?: string;
  blockedFor?: CountryId[];
}

export interface ConditionalEffect {
  condition: (state: CountryState) => boolean;
  effects: Partial<Record<keyof CountryState, number>>;
  label: string;
}

export type DecisionCategory = 'monetary' | 'fiscal' | 'rates' | 'diplomacy' | 'structural' | 'military';

export interface EventChoice {
  id: string;
  label: string;
  description: string;
  icon: string;
  effects: Partial<Record<keyof CountryState, number>>;
  condition?: (state: CountryState) => boolean;
  conditionLabel?: string;
}

export interface WorldEvent {
  id: string;
  title: string;
  description: string;
  lesson: string;
  probability: number;
  cooldownTurns: number;
  effects: Partial<Record<CountryId, Partial<Record<keyof CountryState, number>>>>;
  triggeredBy?: (world: Record<CountryId, CountryState>) => boolean;
  choices?: EventChoice[];
}

export interface WorldNewsItem {
  id: string;
  turn: number;
  text: string;
  type: 'warning' | 'info' | 'good' | 'propagation';
  sourceCountry?: CountryId;
}

export interface PropagationEffect {
  sourceCountry: CountryId;
  indicator: string;
  delta: number;
  label: string;
}

export interface Alliance {
  id: string;
  name: string;
  members: CountryId[];
  type: 'economic' | 'military' | 'both';
  bonuses: {
    tradeBonus: number;      // gdpGrowth bonus per member
    defenseBonus: number;    // militaryStrength bonus
    confidenceBonus: number;
  };
}

export type CrisisSeverity = 'warning' | 'critical';

export interface CrisisAlert {
  id: string;
  type: 'debt_spiral' | 'hyperinflation' | 'social_collapse' | 'credit_default' | 'grace';
  severity: CrisisSeverity;
  title: string;
  description: string;
  recommendation: string;
  turnsUntilGameOver?: number;
}

export type GamePhase = 1 | 2 | 3;

export type Difficulty = 'easy' | 'normal' | 'hard';

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: '🌱 Facile',
  normal: '⚖️ Normal',
  hard: '🔥 Difficile',
};

export const DIFFICULTY_SCORE_MULTIPLIER: Record<Difficulty, number> = {
  easy: 1,
  normal: 1,
  hard: 1.5,
};

export interface AIReaction {
  press: string;
  opposition: string;
  markets: string;
  lesson: string;
  internationalReaction?: string;
}

export interface AIPromptContext {
  playerCountry: CountryState;
  decision?: Decision;
  event?: WorldEvent;
  turn: number;
  quarter: number;
  year: number;
  recentHistory: HistoryEntry[];
}
