import { CountryId, CountryState, GameState } from './types';

export interface Objective {
  id: string;
  label: string;
  description: string;
  icon: string;
  points: number;
  condition: (state: CountryState, game: GameState) => boolean;
  completedAt?: number; // turn when completed
}

export interface CountryObjectives {
  main: Objective;      // Primary hard objective — big reward
  secondary: Objective; // Secondary objective — medium reward
  bonus: Objective;     // Bonus challenge — extra points
  lore: string;         // 1-sentence narrative context
}

export const COUNTRY_OBJECTIVES: Record<CountryId, CountryObjectives> = {
  solaris: {
    lore: "Solara Prime règne sur la galaxie mais sa dette colossale menace sa domination.",
    main: {
      id: 'solaris_main',
      label: 'Réduire la dette',
      description: 'Ramener la dette sous 100% du PIB',
      icon: '🏦',
      points: 300,
      condition: (s) => s.debtRatio < 100,
    },
    secondary: {
      id: 'solaris_secondary',
      label: 'Maîtriser l\'inflation',
      description: 'Maintenir l\'inflation sous 2.5% pendant 4 tours consécutifs',
      icon: '📉',
      points: 150,
      condition: (s, g) => {
        const recent = g.indicatorHistory.slice(-4);
        return recent.length >= 4 && recent.every(e => e.inflation < 2.5);
      },
    },
    bonus: {
      id: 'solaris_bonus',
      label: 'Hégémonie',
      description: 'Atteindre une confiance de 80+ tout en conservant la note AAA',
      icon: '👑',
      points: 200,
      condition: (s) => s.confidence >= 80 && s.creditRating === 'AAA',
    },
  },

  nexara: {
    lore: "Nexara ambitionne de détrôner Solara Prime, mais sa croissance ralentit.",
    main: {
      id: 'nexara_main',
      label: 'Croissance soutenue',
      description: 'Maintenir une croissance au-dessus de 5% pendant 6 tours',
      icon: '🚀',
      points: 300,
      condition: (s, g) => {
        const recent = g.indicatorHistory.slice(-6);
        return recent.length >= 6 && recent.every(e => e.gdpGrowth > 5);
      },
    },
    secondary: {
      id: 'nexara_secondary',
      label: 'Réserves mondiales',
      description: 'Atteindre 4000 Md$ de réserves',
      icon: '💎',
      points: 150,
      condition: (s) => s.reserves >= 4000,
    },
    bonus: {
      id: 'nexara_bonus',
      label: 'Notation A+',
      description: 'Obtenir une note de crédit AA ou mieux',
      icon: '⭐',
      points: 200,
      condition: (s) => ['AAA','AA+','AA','AA-'].includes(s.creditRating),
    },
  },

  verdania: {
    lore: "Verdania est une puissance émergente qui lutte contre ses déséquilibres chroniques.",
    main: {
      id: 'verdania_main',
      label: 'Stabilité fiscale',
      description: 'Ramener la dette sous 70% du PIB',
      icon: '📊',
      points: 300,
      condition: (s) => s.debtRatio < 70,
    },
    secondary: {
      id: 'verdania_secondary',
      label: 'Plein emploi',
      description: 'Réduire le chômage sous 5%',
      icon: '👷',
      points: 150,
      condition: (s) => s.unemployment < 5,
    },
    bonus: {
      id: 'verdania_bonus',
      label: 'Confiance retrouvée',
      description: 'Atteindre une confiance de 70 avec une inflation sous 4%',
      icon: '🌿',
      points: 200,
      condition: (s) => s.confidence >= 70 && s.inflation < 4,
    },
  },

  ketara: {
    lore: "Ket'ara est au bord du gouffre. Chaque trimestre est une lutte pour la survie.",
    main: {
      id: 'ketara_main',
      label: 'Sortir de la crise',
      description: 'Ramener l\'inflation sous 10% et la note au-dessus de CCC',
      icon: '🆘',
      points: 400,
      condition: (s) => s.inflation < 10 && !['CCC','CC','C','D'].includes(s.creditRating),
    },
    secondary: {
      id: 'ketara_secondary',
      label: 'Reconstruction',
      description: 'Atteindre 20 Md$ de réserves',
      icon: '🏗️',
      points: 200,
      condition: (s) => s.reserves >= 20,
    },
    bonus: {
      id: 'ketara_bonus',
      label: 'Miracle économique',
      description: 'Atteindre une croissance de 4%+ depuis une situation de crise',
      icon: '✨',
      points: 300,
      condition: (s) => s.gdpGrowth >= 4 && s.confidence >= 50,
    },
  },

  xynara: {
    lore: "Xynara est le moteur économique galactique, mais sa croissance est en panne.",
    main: {
      id: 'xynara_main',
      label: 'Relancer la machine',
      description: 'Atteindre une croissance de 2.5% ou plus pendant 4 tours',
      icon: '⚙️',
      points: 300,
      condition: (s, g) => {
        const recent = g.indicatorHistory.slice(-4);
        return recent.length >= 4 && recent.every(e => e.gdpGrowth >= 2.5);
      },
    },
    secondary: {
      id: 'xynara_secondary',
      label: 'Maintenir l\'excellence',
      description: 'Conserver la note AAA pendant 8 tours',
      icon: '🥇',
      points: 150,
      condition: (s, g) => {
        return g.turn >= 8 && s.creditRating === 'AAA';
      },
    },
    bonus: {
      id: 'xynara_bonus',
      label: 'Leader galactique',
      description: 'Dépasser Solara Prime en confiance',
      icon: '❄️',
      points: 250,
      condition: (s, g) => s.confidence > g.countries['solaris'].confidence,
    },
  },

  ostaris: {
    lore: "Ostaris souffre d'une hyperinflation dévastatrice. La stabilisation est urgente.",
    main: {
      id: 'ostaris_main',
      label: 'Dompter l\'inflation',
      description: 'Ramener l\'inflation sous 20%',
      icon: '🔥',
      points: 400,
      condition: (s) => s.inflation < 20,
    },
    secondary: {
      id: 'ostaris_secondary',
      label: 'Stabilité monétaire',
      description: 'Maintenir l\'inflation sous 30% pendant 5 tours consécutifs',
      icon: '⚖️',
      points: 200,
      condition: (s, g) => {
        const recent = g.indicatorHistory.slice(-5);
        return recent.length >= 5 && recent.every(e => e.inflation < 30);
      },
    },
    bonus: {
      id: 'ostaris_bonus',
      label: 'Réhabilitation',
      description: 'Obtenir une note BB ou mieux',
      icon: '🔥',
      points: 250,
      condition: (s) => ['AAA','AA+','AA','AA-','A+','A','A-','BBB+','BBB','BBB-','BB+','BB'].includes(s.creditRating),
    },
  },

  lumeria: {
    lore: "Lumeria est la démocratie la plus peuplée — croissance forte mais inégalités criantes.",
    main: {
      id: 'lumeria_main',
      label: 'Décollage économique',
      description: 'Atteindre 5000 Md$ de PIB',
      icon: '💫',
      points: 300,
      condition: (s) => s.gdp >= 5000,
    },
    secondary: {
      id: 'lumeria_secondary',
      label: 'Inclusion sociale',
      description: 'Réduire le chômage sous 5% avec une popularité > 65',
      icon: '🤝',
      points: 200,
      condition: (s) => s.unemployment < 5 && s.popularity > 65,
    },
    bonus: {
      id: 'lumeria_bonus',
      label: 'Investment Grade solide',
      description: 'Atteindre BBB+ ou mieux',
      icon: '📈',
      points: 200,
      condition: (s) => ['AAA','AA+','AA','AA-','A+','A','A-','BBB+'].includes(s.creditRating),
    },
  },

  auron: {
    lore: "Auron est en hyperinflation à 211%. Survivre un seul trimestre est déjà un exploit.",
    main: {
      id: 'auron_main',
      label: 'Stopper l\'hémorragie',
      description: 'Ramener l\'inflation sous 50%',
      icon: '⚡',
      points: 500,
      condition: (s) => s.inflation < 50,
    },
    secondary: {
      id: 'auron_secondary',
      label: 'Reconstruire les réserves',
      description: 'Atteindre 50 Md$ de réserves',
      icon: '💰',
      points: 250,
      condition: (s) => s.reserves >= 50,
    },
    bonus: {
      id: 'auron_bonus',
      label: 'Renaissance',
      description: 'Atteindre une confiance de 50 depuis moins de 20',
      icon: '🌅',
      points: 350,
      condition: (s) => s.confidence >= 50,
    },
  },
};

export function computeScore(
  completedObjectives: string[],
  objectives: CountryObjectives,
  turn: number,
  survived: boolean
): number {
  let score = 0;
  const all = [objectives.main, objectives.secondary, objectives.bonus];
  for (const obj of all) {
    if (completedObjectives.includes(obj.id)) {
      score += obj.points;
    }
  }
  // Survival bonus: +5 per turn survived
  score += turn * 5;
  // Speed bonus: completing all 3 objectives quickly
  const allDone = all.every(o => completedObjectives.includes(o.id));
  if (allDone && turn <= 12) score += 200;
  else if (allDone && turn <= 20) score += 100;
  return score;
}
