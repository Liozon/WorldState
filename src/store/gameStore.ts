import { create } from 'zustand';
import {
  GameState,
  CountryId,
  CountryState,
  Decision,
  WorldEvent,
  AIReaction,
  PendingEffect,
  HistoryEntry,
  GameOverReason,
  TurnSummary,
} from '../engine/types';
import { INITIAL_COUNTRIES, COUNTRY_IDS } from '../engine/countries';
import { INITIAL_TERRITORIES, applyTerritoryBonuses } from '../engine/territories';
import { applyEffects, applyQuarterEnd, downgradeCreditRating } from '../engine/calculator';
import { propagateEventEffects } from '../engine/propagation';
import { WORLD_EVENTS, eventCooldowns } from '../engine/events';
import { computeMarketsNextTurn, applyMarketEffects } from '../engine/markets';
import { COUNTRY_OBJECTIVES, computeScore } from '../engine/objectives';
import { generateWorldNews } from '../engine/newsGenerator';
import { computePropagationReport } from '../engine/propagationReport';
import { applyAIDecisions } from '../engine/aiCountries';
import { INITIAL_ALLIANCES, applyAllianceBonuses, getAllianceForCountry } from '../engine/alliances';
import {
  DiplomaticAction,
  DiplomaticRelation,
  ActiveDeal,
  ActiveSanction,
  ActiveEmbargo,
  SpyIntel,
  DIPLOMATIC_ACTION_COSTS,
  getInitialRelations,
  peaceOfferNextStatus,
} from '../engine/diplomacy';
import { PROJECTS, Project } from '../engine/projects';
import { CHAIN_EVENTS, PendingChainEvent, getChainEventById } from '../engine/eventChains';
import { applyCountryTraits } from '../engine/countryTraits';
import { CrisisAlert, GamePhase, Difficulty, DIFFICULTY_SCORE_MULTIPLIER } from '../engine/types';

const initialState: GameState = {
  phase: 'select',
  playerCountry: 'usa',
  countries: { ...INITIAL_COUNTRIES },
  quarter: 1,
  year: 2024,
  turn: 1,
  activeEvent: null,
  pendingEffects: [],
  history: [],
  gameOverReason: null,
  lastAIReaction: null,
  lowPopularityStreak: 0,
  snapshot: null,
  indicatorHistory: [],
  markets: {
    energyIndex: 100,
    stockIndex: 100,
    goldIndex: 100,
    energyTrend: 0,
    stockTrend: 0,
    goldTrend: 0,
  },
  completedObjectives: [],
  victoryAchieved: false,
  score: 0,
  usedDecisions: [],
  pendingEventChoice: false,
  worldNews: [],
  propagationReport: [],
  territories: JSON.parse(JSON.stringify(INITIAL_TERRITORIES)),
  turnSummary: null,
  aiActions: {},
  alliances: JSON.parse(JSON.stringify(INITIAL_ALLIANCES)),
  playerAlliance: null,
  // Diplomacy
  diplomaticCapital: 3,
  diplomaticRelations: [],
  activeDeals: [],
  activeSanctions: [],
  activeEmbargoes: [],
  spyIntel: [],
  // Projects
  activeProject: null,
  completedProjects: [],
  // Event chains
  pendingChainEvents: [],
  activeChainEvent: null,
  pendingChainEventChoice: false,
  // Phase & crisis
  gamePhase: 1 as GamePhase,
  activeCrises: [],
  difficulty: 'normal' as Difficulty,
  expertMode: false,
};

interface GameStore extends GameState {
  startGame: (country: CountryId, difficulty?: Difficulty, expertMode?: boolean) => void;
  applyDecision: (decision: Decision) => void;
  advanceQuarter: () => void;
  triggerEvent: (event: WorldEvent) => void;
  setAIReaction: (reaction: AIReaction) => void;
  resetGame: () => void;
  dismissEvent: () => void;
  resolveEventChoice: (choiceId: string) => void;
  passWithoutAction: () => void;
  dismissTurnSummary: () => void;
  claimTerritory: (territoryId: string) => void;
  joinAlliance: (allianceId: string) => void;
  createAlliance: (name: string, type: import('../engine/types').Alliance['type'], targetCountry: CountryId) => void;
  applyDiplomaticAction: (targetId: CountryId, action: DiplomaticAction) => void;
  startProject: (projectId: string) => void;
  resolveChainEventChoice: (choiceId: string) => void;
  dismissChainEvent: () => void;
}

function checkGameOver(state: GameState): GameOverReason | null {
  const player = state.countries[state.playerCountry];
  if (!player) return null;

  if (player.confidence <= 10) return 'confidence_collapse';
  if (player.debtRatio >= 200) return 'debt_spiral';
  if (player.inflation >= 50) return 'hyperinflation';
  if (player.creditRating === 'D') return 'default';
  if (state.lowPopularityStreak >= 3) return 'revolution';
  return null;
}

function pickRandomEvent(world: GameState['countries'], turn: number, probabilityMultiplier = 1): WorldEvent | null {
  const eligible = WORLD_EVENTS.filter((event) => {
    const lastUsed = eventCooldowns[event.id] ?? -Infinity;
    if (turn - lastUsed < event.cooldownTurns) return false;
    if (event.triggeredBy) return event.triggeredBy(world);
    return Math.random() < event.probability * probabilityMultiplier;
  });
  if (eligible.length === 0) return null;
  return eligible[Math.floor(Math.random() * eligible.length)];
}

function computeActiveCrises(player: CountryState, difficulty: Difficulty = 'normal'): CrisisAlert[] {
  const crises: CrisisAlert[] = [];
  // Facile : seuils 20% plus tolérants ; Difficile : 20% plus stricts
  const hi = difficulty === 'easy' ? 1.2 : difficulty === 'hard' ? 0.8 : 1;
  const lo = difficulty === 'easy' ? 0.8 : difficulty === 'hard' ? 1.2 : 1;

  // Debt spiral
  if (player.debtRatio > 120 * hi) {
    const turnsLeft = Math.ceil((200 - player.debtRatio) / Math.max(0.5, player.debtRatio * 0.02));
    crises.push({
      id: 'debt_spiral',
      type: 'debt_spiral',
      severity: 'critical',
      title: 'Spirale de la dette — CRITIQUE',
      description: `Dette à ${player.debtRatio.toFixed(0)}% du PIB — effondrement imminent`,
      recommendation: 'Recommandation : Restructuration de la dette d\'urgence',
      turnsUntilGameOver: Math.max(1, turnsLeft),
    });
  } else if (player.debtRatio > 90 * hi) {
    crises.push({
      id: 'debt_spiral',
      type: 'debt_spiral',
      severity: 'warning',
      title: '⚠️ Spirale de la dette',
      description: `Dette à ${player.debtRatio.toFixed(0)}% du PIB — situation préoccupante`,
      recommendation: 'Recommandation : Réduire les dépenses publiques',
    });
  }

  // Hyperinflation
  if (player.inflation > 25 * hi) {
    const turnsLeft = Math.ceil((50 - player.inflation) / Math.max(0.5, player.inflation * 0.05));
    crises.push({
      id: 'hyperinflation',
      type: 'hyperinflation',
      severity: 'critical',
      title: 'Hyperinflation — CRITIQUE',
      description: `Inflation à ${player.inflation.toFixed(1)}% — hyperinflation galopante`,
      recommendation: 'Recommandation : Hausse des taux d\'urgence',
      turnsUntilGameOver: Math.max(1, turnsLeft),
    });
  } else if (player.inflation > 15 * hi) {
    crises.push({
      id: 'hyperinflation',
      type: 'hyperinflation',
      severity: 'warning',
      title: '⚠️ Inflation élevée',
      description: `Inflation à ${player.inflation.toFixed(1)}% — risque d'hyperinflation`,
      recommendation: 'Recommandation : Resserrement monétaire',
    });
  }

  // Social collapse
  if (player.confidence < 20 * lo || player.popularity < 15 * lo) {
    crises.push({
      id: 'social_collapse',
      type: 'social_collapse',
      severity: 'critical',
      title: 'Effondrement social — CRITIQUE',
      description: `Confiance ${player.confidence} / Popularité ${player.popularity} — révolution imminente`,
      recommendation: 'Recommandation : Programme social d\'urgence',
      turnsUntilGameOver: Math.max(1, Math.min(player.confidence, player.popularity)),
    });
  } else if (player.confidence < 30 * lo || player.popularity < 20 * lo) {
    crises.push({
      id: 'social_collapse',
      type: 'social_collapse',
      severity: 'warning',
      title: '⚠️ Tensions sociales',
      description: `Confiance ${player.confidence} / Popularité ${player.popularity} — instabilité croissante`,
      recommendation: 'Recommandation : Augmenter les dépenses sociales',
    });
  }

  // Credit default
  if (player.creditRating === 'D') {
    crises.push({
      id: 'credit_default',
      type: 'credit_default',
      severity: 'critical',
      title: '🔴 Défaut de paiement — ALERTE ROUGE',
      description: 'Note souveraine D — le pays est en défaut de paiement',
      recommendation: 'Recommandation : Négociations d\'urgence avec le FMI',
      turnsUntilGameOver: 1,
    });
  }

  return crises;
}

function computeGamePhase(turn: number): GamePhase {
  if (turn <= 8) return 1;
  if (turn <= 20) return 2;
  return 3;
}

export const useGameStore = create<GameStore>((set, get) => ({
  ...initialState,

  startGame: (country: CountryId, difficulty: Difficulty = 'normal', expertMode = false) => {
    set({
      ...initialState,
      phase: 'playing',
      playerCountry: country,
      difficulty,
      expertMode,
      countries: JSON.parse(JSON.stringify(INITIAL_COUNTRIES)),
      diplomaticRelations: getInitialRelations(country),
      diplomaticCapital: difficulty === 'easy' ? 4 : 3,
      activeDeals: [],
      activeSanctions: [],
      activeEmbargoes: [],
      spyIntel: [],
      activeProject: null,
      completedProjects: [],
      pendingChainEvents: [],
      activeChainEvent: null,
      pendingChainEventChoice: false,
      gamePhase: 1 as GamePhase,
      activeCrises: [],
    });
  },

  applyDecision: (decision: Decision) => {
    const state = get();
    const player = state.countries[state.playerCountry];

    // Apply immediate effects
    let updatedPlayer = applyEffects(player, decision.immediateEffects);

    // Apply conditional effects
    if (decision.conditionalEffects) {
      for (const cond of decision.conditionalEffects) {
        if (cond.condition(player)) {
          updatedPlayer = applyEffects(updatedPlayer, cond.effects);
        }
      }
    }

    // Special case: debt_restructure downgrades credit rating
    if (decision.id === 'debt_restructure') {
      updatedPlayer = {
        ...updatedPlayer,
        creditRating: downgradeCreditRating(updatedPlayer.creditRating, 3),
      };
    }

    // Special case: china_deal reduces USA relations
    if (decision.id === 'china_deal') {
      const relations = { ...updatedPlayer.relations };
      relations['usa'] = (relations['usa'] ?? 0) - 15;
      updatedPlayer = { ...updatedPlayer, relations };
    }

    // Schedule delayed effects
    const newPending: PendingEffect[] = [];
    if (Object.keys(decision.delayedEffects).length > 0) {
      newPending.push({
        id: `${decision.id}_${state.turn}`,
        appliesAtTurn: state.turn + decision.delayTurns,
        targetCountry: state.playerCountry,
        effects: decision.delayedEffects,
        label: `Effets différés : ${decision.label}`,
      });
    }

    const historyEntry: HistoryEntry = {
      turn: state.turn,
      quarter: state.quarter,
      year: state.year,
      type: 'decision',
      label: decision.label,
      effects: decision.immediateEffects,
    };

    set({
      countries: {
        ...state.countries,
        [state.playerCountry]: updatedPlayer,
      },
      pendingEffects: [...state.pendingEffects, ...newPending],
      history: [...state.history, historyEntry],
      usedDecisions: [...state.usedDecisions, decision.id],
    });
    get().advanceQuarter();
  },

  advanceQuarter: () => {
    const state = get();
    const newTurn = state.turn + 1;
    const prevCountriesSnapshot = state.countries;

    // Save snapshot before quarter
    const snapshot = {
      ...(state.snapshot ?? {}),
      [state.playerCountry]: {
        gdpGrowth: state.countries[state.playerCountry].gdpGrowth,
        inflation: state.countries[state.playerCountry].inflation,
        unemployment: state.countries[state.playerCountry].unemployment,
        debtRatio: state.countries[state.playerCountry].debtRatio,
        reserves: state.countries[state.playerCountry].reserves,
        confidence: state.countries[state.playerCountry].confidence,
        interestRate: state.countries[state.playerCountry].interestRate,
        popularity: state.countries[state.playerCountry].popularity,
      }
    };

    // 1. Apply matured pending effects
    let countries = { ...state.countries };
    const remainingPending: PendingEffect[] = [];
    const appliedEffects: HistoryEntry[] = [];

    for (const effect of state.pendingEffects) {
      if (effect.appliesAtTurn <= newTurn) {
        const target = countries[effect.targetCountry];
        countries[effect.targetCountry] = applyEffects(target, effect.effects);
        appliedEffects.push({
          turn: newTurn,
          quarter: state.quarter,
          year: state.year,
          type: 'effect',
          label: effect.label,
          effects: effect.effects,
        });
      } else {
        remainingPending.push(effect);
      }
    }

    // 2. Apply quarter end calculations to all countries
    for (const id of COUNTRY_IDS) {
      countries[id] = applyQuarterEnd(countries[id]);
    }

    // Apply territory bonuses
    countries = applyTerritoryBonuses(countries, state.territories) as Record<CountryId, any>;

    // Apply AI decisions for non-player countries (less aggressive on easy)
    const aiResult = applyAIDecisions(countries, state.playerCountry, state.difficulty === 'easy' ? 0.6 : 1);
    countries = aiResult.countries as Record<CountryId, CountryState>;
    const newAiActions = aiResult.aiActions;

    // Apply alliance bonuses
    countries = applyAllianceBonuses(countries, state.alliances) as Record<CountryId, CountryState>;

    // Set playerAlliance
    const playerAlli = getAllianceForCountry(state.alliances, state.playerCountry);

    // 3. Compute new quarter/year
    let newQuarter = ((state.quarter % 4) + 1) as 1 | 2 | 3 | 4;
    let newYear = state.year;
    if (state.quarter === 4) newYear += 1;

    // 4. Check low popularity streak
    const player = countries[state.playerCountry];
    let newStreak = state.lowPopularityStreak;
    if (player.popularity < 5) {
      newStreak += 1;
    } else {
      newStreak = 0;
    }

    // Compute new markets and apply effects
    const prevMarkets = state.markets;
    const newMarkets = computeMarketsNextTurn(prevMarkets, countries);
    for (const id of COUNTRY_IDS) {
      const marketEffects = applyMarketEffects(countries[id], newMarkets, prevMarkets);
      countries[id] = applyEffects(countries[id], marketEffects);
    }

    // Apply country traits (after markets are computed)
    const traitResult = applyCountryTraits(
      countries,
      state.playerCountry,
      state.territories as Record<string, { resource: string; controlledBy: CountryId }>,
      { energyIndex: newMarkets.energyIndex, prevEnergyIndex: prevMarkets.energyIndex },
      state.activeSanctions ?? [],
      state.activeEmbargoes ?? [],
      state.diplomaticRelations ?? [],
      newTurn,
    );
    countries = traitResult.countries as Record<CountryId, CountryState>;
    if (traitResult.instabiliteChroniqueFires) {
      const turkey = countries['turkey'];
      countries['turkey'] = applyEffects(turkey, { confidence: -3, gdpGrowth: -0.3 });
    }

    // 5. Pick random event
    const maybeEvent = pickRandomEvent(countries, newTurn, state.difficulty === 'hard' ? 1.3 : 1);
    if (maybeEvent) {
      eventCooldowns[maybeEvent.id] = newTurn;
      countries = propagateEventEffects(countries, maybeEvent);
    }

    // Apply diplomatic effects (sanctions, embargoes, trade deals)
    const newActiveSanctions: ActiveSanction[] = [];
    for (const sanction of (state.activeSanctions ?? [])) {
      if (sanction.turnsLeft > 1) {
        newActiveSanctions.push({ ...sanction, turnsLeft: sanction.turnsLeft - 1 });
        // Apply sanction effects to target
        const target = countries[sanction.countryId];
        if (target) {
          countries[sanction.countryId] = applyEffects(target, {
            gdpGrowth: sanction.gdpPenalty,
            confidence: sanction.confidencePenalty,
          });
        }
      }
    }

    const newActiveEmbargoes: ActiveEmbargo[] = [];
    for (const embargo of (state.activeEmbargoes ?? [])) {
      if (embargo.turnsLeft > 1) {
        newActiveEmbargoes.push({ ...embargo, turnsLeft: embargo.turnsLeft - 1 });
        // Apply embargo effects
        const target = countries[embargo.countryId];
        if (target) {
          countries[embargo.countryId] = applyEffects(target, { gdpGrowth: -1.0 });
        }
        // Cost to player
        const playerCountryState = countries[state.playerCountry];
        countries[state.playerCountry] = applyEffects(playerCountryState, { gdpGrowth: -0.2 });
      }
    }

    const newActiveDeals: ActiveDeal[] = [];
    for (const deal of (state.activeDeals ?? [])) {
      if (deal.turnsLeft > 1) {
        newActiveDeals.push({ ...deal, turnsLeft: deal.turnsLeft - 1 });
        // Apply trade deal bonus to player
        const playerCountryState = countries[state.playerCountry];
        countries[state.playerCountry] = applyEffects(playerCountryState, { gdpGrowth: deal.bonus });
      }
    }

    // Decrement spy intel
    const newSpyIntel: SpyIntel[] = (state.spyIntel ?? [])
      .filter(s => s.turnsLeft > 1)
      .map(s => ({ ...s, turnsLeft: s.turnsLeft - 1 }));

    // Replenish diplomatic capital (+1 per turn, max 5)
    const newDiplomaticCapital = Math.min(5, (state.diplomaticCapital ?? 3) + 1);

    // Handle project progress
    let newActiveProject = state.activeProject ? { ...state.activeProject } : null;
    let newCompletedProjects = [...(state.completedProjects ?? [])];
    let projectCompletedLabel: string | undefined;
    if (newActiveProject) {
      newActiveProject.turnsLeft -= 1;
      if (newActiveProject.turnsLeft <= 0) {
        // Apply permanent effects
        const proj = PROJECTS.find(p => p.id === newActiveProject!.projectId);
        if (proj) {
          const playerCountryState = countries[state.playerCountry];
          let updatedPlayer = applyEffects(playerCountryState, proj.permanentEffects as Partial<Record<keyof CountryState, number>>);
          updatedPlayer = applyEffects(updatedPlayer, proj.completionBonus as Partial<Record<keyof CountryState, number>>);
          countries[state.playerCountry] = updatedPlayer;
          projectCompletedLabel = proj.label;
        }
        newCompletedProjects = [...newCompletedProjects, newActiveProject.projectId];
        newActiveProject = null;
      }
    }

    // Handle event chains
    let newPendingChainEvents: PendingChainEvent[] = [...(state.pendingChainEvents ?? [])];
    let firedChainEvent = null;

    // Fire pending chain events that are due
    const duePending = newPendingChainEvents.filter(p => p.fireOnTurn <= newTurn);
    newPendingChainEvents = newPendingChainEvents.filter(p => p.fireOnTurn > newTurn);

    if (duePending.length > 0) {
      const dueEvent = getChainEventById(duePending[0].eventId);
      if (dueEvent) {
        firedChainEvent = dueEvent;
        // Apply chain event effects to all countries
        for (const [countryId, effects] of Object.entries(dueEvent.effects)) {
          const target = countries[countryId as CountryId];
          if (target && effects) {
            countries[countryId as CountryId] = applyEffects(target, effects as Partial<Record<keyof CountryState, number>>);
          }
        }
      }
    }

    // Check trigger conditions for new chain events
    if (maybeEvent?.id === 'global_financial_crisis') {
      newPendingChainEvents.push({ eventId: 'capital_flight_chain', fireOnTurn: newTurn + 2, sourceEventId: 'global_financial_crisis' });
    }

    if (maybeEvent?.id === 'climate_disaster') {
      newPendingChainEvents.push({ eventId: 'international_aid', fireOnTurn: newTurn + 1, sourceEventId: 'climate_disaster' });
    }

    // Inflation spiral -> general strike
    const inflationCountries = COUNTRY_IDS.filter(id => countries[id].inflation > 12);
    if (inflationCountries.length > 0 && !newPendingChainEvents.some(p => p.eventId === 'general_strike')) {
      newPendingChainEvents.push({ eventId: 'general_strike', fireOnTurn: newTurn + 1 });
    }

    // Arms race condition
    const highMilitary = COUNTRY_IDS.some(id => countries[id].militaryStrength > 80);
    if (highMilitary && !newPendingChainEvents.some(p => p.eventId === 'arms_race')) {
      newPendingChainEvents.push({ eventId: 'arms_race', fireOnTurn: newTurn + 1 });
    }

    // Tech boom -> talent attraction if player completed digital project
    if (projectCompletedLabel) {
      const completedProj = PROJECTS.find(p => p.label === projectCompletedLabel);
      if (completedProj?.category === 'digital') {
        newPendingChainEvents.push({ eventId: 'talent_attraction', fireOnTurn: newTurn + 1 });
      }
    }

    // Climate disaster 5% chance
    if (Math.random() < 0.05 && !newPendingChainEvents.some(p => p.eventId === 'international_aid')) {
      newPendingChainEvents.push({ eventId: 'international_aid', fireOnTurn: newTurn + 1 });
    }

    const newHistory = [...state.history, ...appliedEffects];
    if (maybeEvent) {
      newHistory.push({
        turn: newTurn,
        quarter: newQuarter,
        year: newYear,
        type: 'event',
        label: maybeEvent.title,
        effects: {},
      });
    }

    const newIndicatorHistory = [
      ...(state.indicatorHistory ?? []),
      {
        turn: newTurn,
        quarter: newQuarter,
        year: newYear,
        gdpGrowth: countries[state.playerCountry].gdpGrowth,
        inflation: countries[state.playerCountry].inflation,
        unemployment: countries[state.playerCountry].unemployment,
        debtRatio: countries[state.playerCountry].debtRatio,
        confidence: countries[state.playerCountry].confidence,
        popularity: countries[state.playerCountry].popularity,
      }
    ];

    // Check objectives
    const objectives = COUNTRY_OBJECTIVES[state.playerCountry];
    const allObjectives = [objectives.main, objectives.secondary, objectives.bonus];
    const newCompleted = [...state.completedObjectives];
    for (const obj of allObjectives) {
      if (!newCompleted.includes(obj.id)) {
        if (obj.condition(countries[state.playerCountry], {
          ...state,
          countries,
          turn: newTurn,
          indicatorHistory: newIndicatorHistory,
        } as any)) {
          newCompleted.push(obj.id);
        }
      }
    }
    const allDone = allObjectives.every(o => newCompleted.includes(o.id));
    const newScore = Math.round(computeScore(newCompleted, objectives, newTurn, true) * DIFFICULTY_SCORE_MULTIPLIER[state.difficulty ?? 'normal']);

    const newWorldNews = generateWorldNews(countries, state.playerCountry, newTurn, prevCountriesSnapshot);
    const newPropagationReport = computePropagationReport(prevCountriesSnapshot, countries, state.playerCountry);

    const oldPlayer = state.countries[state.playerCountry];
    const newPlayer = countries[state.playerCountry];
    const newlyCompleted = newCompleted.filter(id => !state.completedObjectives.includes(id));
    const turnSummary: TurnSummary = {
      turn: newTurn,
      quarter: newQuarter,
      year: newYear,
      playerDeltas: {
        gdpGrowth: newPlayer.gdpGrowth - oldPlayer.gdpGrowth,
        inflation: newPlayer.inflation - oldPlayer.inflation,
        unemployment: newPlayer.unemployment - oldPlayer.unemployment,
        debtRatio: newPlayer.debtRatio - oldPlayer.debtRatio,
        confidence: newPlayer.confidence - oldPlayer.confidence,
        popularity: newPlayer.popularity - oldPlayer.popularity,
      },
      eventTitle: maybeEvent?.title,
      chainEventTitle: firedChainEvent?.title,
      worldHeadlines: newWorldNews.slice(0, 2).map(n => n.text),
      objectivesCompleted: newlyCompleted,
      projectCompleted: projectCompletedLabel,
    };

    const nextState: Partial<GameState> = {
      countries,
      turn: newTurn,
      quarter: newQuarter,
      year: newYear,
      pendingEffects: remainingPending,
      history: newHistory,
      activeEvent: maybeEvent ?? state.activeEvent,
      lowPopularityStreak: newStreak,
      snapshot,
      indicatorHistory: newIndicatorHistory,
      markets: newMarkets,
      completedObjectives: newCompleted,
      victoryAchieved: allDone,
      score: newScore,
      usedDecisions: [],
      pendingEventChoice: !!(maybeEvent?.choices && maybeEvent.choices.length > 0),
      worldNews: newWorldNews,
      propagationReport: newPropagationReport,
      turnSummary,
      aiActions: newAiActions,
      playerAlliance: playerAlli?.id ?? state.playerAlliance,
      diplomaticCapital: newDiplomaticCapital,
      activeSanctions: newActiveSanctions,
      activeEmbargoes: newActiveEmbargoes,
      activeDeals: newActiveDeals,
      spyIntel: newSpyIntel,
      activeProject: newActiveProject,
      completedProjects: newCompletedProjects,
      pendingChainEvents: newPendingChainEvents,
      activeChainEvent: firedChainEvent,
      pendingChainEventChoice: !!(firedChainEvent?.choices && firedChainEvent.choices.length > 0),
      gamePhase: computeGamePhase(newTurn),
      activeCrises: computeActiveCrises(countries[state.playerCountry], state.difficulty),
    };

    // 6. Check game over
    const tempState = { ...state, ...nextState } as GameState;
    const reason = checkGameOver(tempState);
    if (reason) {
      nextState.phase = 'gameover';
      nextState.gameOverReason = reason;
    }

    set(nextState);
  },

  triggerEvent: (event: WorldEvent) => {
    const state = get();
    const updatedCountries = propagateEventEffects(state.countries, event);
    eventCooldowns[event.id] = state.turn;

    const historyEntry: HistoryEntry = {
      turn: state.turn,
      quarter: state.quarter,
      year: state.year,
      type: 'event',
      label: event.title,
      effects: {},
    };

    set({
      countries: updatedCountries,
      activeEvent: event,
      history: [...state.history, historyEntry],
    });
  },

  setAIReaction: (reaction: AIReaction) => {
    set({ lastAIReaction: reaction });
  },

  dismissEvent: () => {
    set({ activeEvent: null });
  },

  resolveEventChoice: (choiceId: string) => {
    const state = get();
    if (!state.activeEvent?.choices) return;
    const choice = state.activeEvent.choices.find(c => c.id === choiceId);
    if (!choice) return;
    const player = state.countries[state.playerCountry];
    const updated = applyEffects(player, choice.effects);
    set({
      countries: { ...state.countries, [state.playerCountry]: updated },
      pendingEventChoice: false,
      history: [...state.history, {
        turn: state.turn,
        quarter: state.quarter,
        year: state.year,
        type: 'decision',
        label: `Réponse à "${state.activeEvent.title}": ${choice.label}`,
        effects: choice.effects,
      }],
    });
  },

  passWithoutAction: () => {
    get().advanceQuarter();
  },

  dismissTurnSummary: () => {
    set({ turnSummary: null });
  },

  claimTerritory: (territoryId: string) => {
    const state = get();
    const territory = state.territories[territoryId];
    if (!territory || !territory.contested) return;
    const player = state.countries[state.playerCountry];
    if (player.militaryStrength < 40) return;
    const newTerritories = {
      ...state.territories,
      [territoryId]: { ...territory, controlledBy: state.playerCountry, contested: false },
    };
    const updatedPlayer = { ...player, militaryBudget: player.militaryBudget + 0.3 };
    set({
      territories: newTerritories,
      countries: { ...state.countries, [state.playerCountry]: updatedPlayer },
    });
  },

  joinAlliance: (allianceId: string) => {
    const state = get();
    const alliance = state.alliances.find(a => a.id === allianceId);
    if (!alliance) return;
    const updatedAlliances = state.alliances.map(a =>
      a.id === allianceId ? { ...a, members: [...a.members, state.playerCountry] } : a
    );
    set({ alliances: updatedAlliances, playerAlliance: allianceId });
  },

  createAlliance: (name: string, type: import('../engine/types').Alliance['type'], targetCountry: CountryId) => {
    const state = get();
    const newAlliance: import('../engine/types').Alliance = {
      id: `alliance_${Date.now()}`,
      name,
      members: [state.playerCountry, targetCountry],
      type,
      bonuses: {
        tradeBonus: type === 'economic' || type === 'both' ? 0.25 : 0.1,
        defenseBonus: type === 'military' || type === 'both' ? 8 : 2,
        confidenceBonus: 2,
      },
    };
    const player = state.countries[state.playerCountry];
    const updatedRelations = { ...player.relations, [targetCountry]: (player.relations[targetCountry] ?? 0) + 20 };
    set({
      alliances: [...state.alliances, newAlliance],
      playerAlliance: newAlliance.id,
      countries: {
        ...state.countries,
        [state.playerCountry]: { ...player, relations: updatedRelations },
      },
    });
  },

  applyDiplomaticAction: (targetId: CountryId, action: DiplomaticAction) => {
    const state = get();
    const cost = DIPLOMATIC_ACTION_COSTS[action];
    if ((state.diplomaticCapital ?? 0) < cost) return;

    const newCapital = state.diplomaticCapital - cost;
    let updatedRelations = [...(state.diplomaticRelations ?? [])];
    let newActiveDeals = [...(state.activeDeals ?? [])];
    let newActiveSanctions = [...(state.activeSanctions ?? [])];
    let newActiveEmbargoes = [...(state.activeEmbargoes ?? [])];
    let newSpyIntel = [...(state.spyIntel ?? [])];

    const relIdx = updatedRelations.findIndex(r => r.countryId === targetId);
    const rel: DiplomaticRelation = relIdx >= 0 ? { ...updatedRelations[relIdx] } : {
      countryId: targetId,
      status: 'neutral',
      tradeBonus: 0,
      sanctionLevel: 0,
    };

    let countries = { ...state.countries };

    switch (action) {
      case 'sanction': {
        rel.sanctionLevel = Math.min(3, rel.sanctionLevel + 1);
        rel.status = 'hostile';
        newActiveSanctions.push({ countryId: targetId, turnsLeft: 3, gdpPenalty: -0.5, confidencePenalty: -3 });
        break;
      }
      case 'trade_deal': {
        rel.tradeBonus += 0.3;
        rel.status = rel.status === 'neutral' ? 'friendly' : rel.status;
        newActiveDeals.push({ countryId: targetId, turnsLeft: 4, bonus: 0.3 });
        break;
      }
      case 'embargo': {
        rel.status = 'hostile';
        newActiveEmbargoes.push({ countryId: targetId, turnsLeft: 3 });
        break;
      }
      case 'peace_offer': {
        rel.status = peaceOfferNextStatus(rel.status);
        break;
      }
      case 'spy_mission': {
        newSpyIntel = newSpyIntel.filter(s => s.countryId !== targetId);
        newSpyIntel.push({ countryId: targetId, turnsLeft: 2 });
        break;
      }
    }

    if (relIdx >= 0) {
      updatedRelations[relIdx] = rel;
    } else {
      updatedRelations.push(rel);
    }

    set({
      diplomaticCapital: newCapital,
      diplomaticRelations: updatedRelations,
      activeDeals: newActiveDeals,
      activeSanctions: newActiveSanctions,
      activeEmbargoes: newActiveEmbargoes,
      spyIntel: newSpyIntel,
      countries,
    });
  },

  startProject: (projectId: string) => {
    const state = get();
    if (state.activeProject) return; // already a project active
    if (state.completedProjects.includes(projectId)) return;
    const proj = PROJECTS.find(p => p.id === projectId);
    if (!proj) return;
    if (proj.prerequisite && !proj.prerequisite(state.countries[state.playerCountry])) return;
    set({ activeProject: { projectId, turnsLeft: proj.cost } });
  },

  resolveChainEventChoice: (choiceId: string) => {
    const state = get();
    if (!state.activeChainEvent?.choices) return;
    const choice = state.activeChainEvent.choices.find(c => c.id === choiceId);
    if (!choice) return;
    const player = state.countries[state.playerCountry];
    const updated = applyEffects(player, choice.effects);
    set({
      countries: { ...state.countries, [state.playerCountry]: updated },
      pendingChainEventChoice: false,
      history: [...state.history, {
        turn: state.turn,
        quarter: state.quarter,
        year: state.year,
        type: 'decision',
        label: `Réponse chaîne "${state.activeChainEvent.title}": ${choice.label}`,
        effects: choice.effects,
      }],
    });
  },

  dismissChainEvent: () => {
    set({ activeChainEvent: null, pendingChainEventChoice: false });
  },

  resetGame: () => {
    set({
      ...initialState,
      countries: JSON.parse(JSON.stringify(INITIAL_COUNTRIES)),
      territories: JSON.parse(JSON.stringify(INITIAL_TERRITORIES)),
      alliances: JSON.parse(JSON.stringify(INITIAL_ALLIANCES)),
    });
  },
}));
