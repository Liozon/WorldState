import { GameState } from './types';
import { isFeatureUnlocked } from './unlocks';

export interface AdvisorSuggestion {
  icon: string;
  text: string;
  tone: 'crisis' | 'warning' | 'action' | 'flavor';
}

const FLAVOR_TEXTS = [
  "L'économie est stable. Préparez l'avenir.",
  'Aucune menace immédiate. Consolidez vos acquis.',
  "Le calme avant la tempête ? Renforcez vos fondations.",
  'Tout va bien. Investissez dans le long terme.',
];

export function computeAdvisorSuggestion(state: GameState): AdvisorSuggestion {
  // 1. Active crisis → relay the crisis recommendation
  const crisis = state.activeCrises?.find(c => c.severity === 'critical') ?? state.activeCrises?.[0];
  if (crisis) {
    return {
      icon: '🚨',
      text: `${crisis.title} — ${crisis.recommendation}`,
      tone: 'crisis',
    };
  }

  // 2. Inflation rising 3 turns in a row → monetary action
  const hist = state.indicatorHistory ?? [];
  if (hist.length >= 3) {
    const last3 = hist.slice(-3);
    const rising = last3[2].inflation > last3[1].inflation && last3[1].inflation > last3[0].inflation;
    if (rising) {
      return {
        icon: '📈',
        text: "L'inflation grimpe depuis 3 trimestres. Envisagez une action monétaire (hausse des taux).",
        tone: 'warning',
      };
    }
  }

  // 3. Diplomatic capital maxed → use diplomacy
  if ((state.diplomaticCapital ?? 0) >= 5 && isFeatureUnlocked('diplomacy', state.turn, state.expertMode)) {
    return {
      icon: '🤝',
      text: 'Votre capital diplomatique est au maximum (5/5). Utilisez-le : accord commercial, sanction ou mission d\'espionnage.',
      tone: 'action',
    };
  }

  // 4. No active project and projects unlocked → start one
  if (!state.activeProject && isFeatureUnlocked('projects', state.turn, state.expertMode)) {
    return {
      icon: '🏛️',
      text: 'Aucun projet national en cours. Lancez un projet pour des bonus permanents.',
      tone: 'action',
    };
  }

  // 5. Flavor
  return {
    icon: '🌍',
    text: FLAVOR_TEXTS[state.turn % FLAVOR_TEXTS.length],
    tone: 'flavor',
  };
}
