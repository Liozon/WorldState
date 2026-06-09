import { useGameStore } from '../store/gameStore';
import { CountryId } from '../engine/types';

export function useGameState() {
  const state = useGameStore();
  const playerCountry = state.countries[state.playerCountry];

  return {
    phase: state.phase,
    playerCountry,
    allCountries: state.countries,
    quarter: state.quarter,
    year: state.year,
    turn: state.turn,
    activeEvent: state.activeEvent,
    pendingEffects: state.pendingEffects,
    history: state.history,
    gameOverReason: state.gameOverReason,
    lastAIReaction: state.lastAIReaction,
    startGame: state.startGame,
    applyDecision: state.applyDecision,
    advanceQuarter: state.advanceQuarter,
    triggerEvent: state.triggerEvent,
    resetGame: state.resetGame,
    dismissEvent: state.dismissEvent,
  };
}

export function useCountry(id: CountryId) {
  return useGameStore((s) => s.countries[id]);
}
