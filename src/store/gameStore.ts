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
};

interface GameStore extends GameState {
  startGame: (country: CountryId) => void;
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

function pickRandomEvent(world: GameState['countries'], turn: number): WorldEvent | null {
  const eligible = WORLD_EVENTS.filter((event) => {
    const lastUsed = eventCooldowns[event.id] ?? -Infinity;
    if (turn - lastUsed < event.cooldownTurns) return false;
    if (event.triggeredBy) return event.triggeredBy(world);
    return Math.random() < event.probability;
  });
  if (eligible.length === 0) return null;
  return eligible[Math.floor(Math.random() * eligible.length)];
}

export const useGameStore = create<GameStore>((set, get) => ({
  ...initialState,

  startGame: (country: CountryId) => {
    set({
      ...initialState,
      phase: 'playing',
      playerCountry: country,
      countries: JSON.parse(JSON.stringify(INITIAL_COUNTRIES)),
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

    // Apply AI decisions for non-player countries
    const aiResult = applyAIDecisions(countries, state.playerCountry);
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

    // 5. Pick random event
    const maybeEvent = pickRandomEvent(countries, newTurn);
    if (maybeEvent) {
      eventCooldowns[maybeEvent.id] = newTurn;
      countries = propagateEventEffects(countries, maybeEvent);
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
    const newScore = computeScore(newCompleted, objectives, newTurn, true);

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
      worldHeadlines: newWorldNews.slice(0, 2).map(n => n.text),
      objectivesCompleted: newlyCompleted,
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

  resetGame: () => {
    set({
      ...initialState,
      countries: JSON.parse(JSON.stringify(INITIAL_COUNTRIES)),
      territories: JSON.parse(JSON.stringify(INITIAL_TERRITORIES)),
      alliances: JSON.parse(JSON.stringify(INITIAL_ALLIANCES)),
    });
  },
}));
