import { useState, useCallback } from 'react';
import { useGameStore } from '../store/gameStore';
import { getDecisionReaction, getEventReaction } from '../ai/client';
import { Decision, WorldEvent, AIReaction } from '../engine/types';

export function useAI() {
  const [loading, setLoading] = useState(false);
  const state = useGameStore();

  const reactToDecision = useCallback(
    async (decision: Decision): Promise<AIReaction> => {
      setLoading(true);
      try {
        const reaction = await getDecisionReaction({
          playerCountry: state.countries[state.playerCountry],
          decision,
          turn: state.turn,
          quarter: state.quarter,
          year: state.year,
          recentHistory: state.history.slice(-5),
        });
        state.setAIReaction(reaction);
        return reaction;
      } finally {
        setLoading(false);
      }
    },
    [state]
  );

  const reactToEvent = useCallback(
    async (event: WorldEvent) => {
      setLoading(true);
      try {
        const result = await getEventReaction({
          playerCountry: state.countries[state.playerCountry],
          event,
          turn: state.turn,
          quarter: state.quarter,
          year: state.year,
          recentHistory: state.history.slice(-5),
        });
        return result;
      } finally {
        setLoading(false);
      }
    },
    [state]
  );

  return { loading, reactToDecision, reactToEvent };
}
