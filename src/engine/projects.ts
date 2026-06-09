import { CountryState } from './types';

export interface Project {
  id: string;
  label: string;
  description: string;
  category: 'energy' | 'education' | 'infrastructure' | 'digital' | 'health';
  cost: number; // quarters to complete
  prerequisite?: (country: CountryState) => boolean;
  prerequisiteLabel?: string;
  permanentEffects: Partial<Record<keyof CountryState, number>>;
  completionBonus: Partial<Record<keyof CountryState, number>>;
  icon: string;
}

export const PROJECTS: Project[] = [
  // Energy
  {
    id: 'energy_transition',
    label: 'Transition énergétique',
    description: 'Développer les énergies renouvelables pour réduire la dépendance aux combustibles fossiles.',
    category: 'energy',
    cost: 4,
    permanentEffects: { inflation: -0.5, gdpGrowth: 0.3 },
    completionBonus: { confidence: 5, popularity: 3 },
    icon: '☀️',
  },
  {
    id: 'nuclear_energy',
    label: 'Programme nucléaire civil',
    description: 'Construction de centrales nucléaires pour assurer l\'indépendance énergétique.',
    category: 'energy',
    cost: 6,
    prerequisite: (c) => c.gdp > 500,
    prerequisiteLabel: 'PIB > 500 Md$',
    permanentEffects: { inflation: -0.8, gdpGrowth: 0.5 },
    completionBonus: { confidence: 8, militaryStrength: 5 },
    icon: '⚛️',
  },
  {
    id: 'smart_grid',
    label: 'Réseau électrique intelligent',
    description: 'Moderniser l\'infrastructure électrique pour améliorer l\'efficacité énergétique.',
    category: 'energy',
    cost: 3,
    permanentEffects: { inflation: -0.3, gdpGrowth: 0.2 },
    completionBonus: { confidence: 3 },
    icon: '🔌',
  },

  // Education
  {
    id: 'literacy_plan',
    label: 'Plan d\'alphabétisation',
    description: 'Programme national pour améliorer le niveau d\'éducation de base.',
    category: 'education',
    cost: 3,
    permanentEffects: { unemployment: -0.5 },
    completionBonus: { popularity: 5, confidence: 3 },
    icon: '📚',
  },
  {
    id: 'university_reform',
    label: 'Réforme universitaire',
    description: 'Améliorer la qualité de l\'enseignement supérieur et de la recherche.',
    category: 'education',
    cost: 4,
    permanentEffects: { unemployment: -0.8, gdpGrowth: 0.3 },
    completionBonus: { confidence: 5 },
    icon: '🎓',
  },
  {
    id: 'vocational_training',
    label: 'Formation professionnelle',
    description: 'Développer l\'apprentissage et la formation en alternance.',
    category: 'education',
    cost: 2,
    permanentEffects: { unemployment: -0.6 },
    completionBonus: { popularity: 4 },
    icon: '🔧',
  },

  // Infrastructure
  {
    id: 'grand_infrastructure',
    label: 'Grand plan d\'infrastructure',
    description: 'Programme massif de construction de routes, ponts et ports.',
    category: 'infrastructure',
    cost: 5,
    permanentEffects: { gdpGrowth: 0.6, unemployment: -0.8 },
    completionBonus: { confidence: 6, popularity: 8 },
    icon: '🏗️',
  },
  {
    id: 'high_speed_rail',
    label: 'Réseau ferroviaire à grande vitesse',
    description: 'Construction d\'un réseau de trains à grande vitesse.',
    category: 'infrastructure',
    cost: 5,
    prerequisite: (c) => c.gdp > 300,
    prerequisiteLabel: 'PIB > 300 Md$',
    permanentEffects: { gdpGrowth: 0.4, unemployment: -0.5 },
    completionBonus: { popularity: 6, confidence: 4 },
    icon: '🚅',
  },

  // Digital
  {
    id: 'digital_plan',
    label: 'Plan numérique national',
    description: 'Déploiement de la fibre optique et développement de l\'économie numérique.',
    category: 'digital',
    cost: 3,
    permanentEffects: { gdpGrowth: 0.4, confidence: 2 },
    completionBonus: { confidence: 5, popularity: 4 },
    icon: '💻',
  },
  {
    id: 'ai_research',
    label: 'Centre de recherche en IA',
    description: 'Investissement dans la recherche en intelligence artificielle.',
    category: 'digital',
    cost: 4,
    prerequisite: (c) => c.gdpGrowth > 1,
    prerequisiteLabel: 'Croissance du PIB > 1%',
    permanentEffects: { gdpGrowth: 0.7, unemployment: -0.3 },
    completionBonus: { confidence: 8, popularity: 3 },
    icon: '🤖',
  },
  {
    id: 'egovernment',
    label: 'Administration numérique',
    description: 'Dématérialisation des services publics pour améliorer l\'efficacité.',
    category: 'digital',
    cost: 2,
    permanentEffects: { gdpGrowth: 0.2, confidence: 1 },
    completionBonus: { popularity: 5, confidence: 3 },
    icon: '🖥️',
  },

  // Health
  {
    id: 'universal_health',
    label: 'Système de santé universel',
    description: 'Mise en place d\'une couverture médicale universelle pour tous les citoyens.',
    category: 'health',
    cost: 4,
    permanentEffects: { popularity: 5, confidence: 3 },
    completionBonus: { popularity: 8, confidence: 5 },
    icon: '🏥',
  },
  {
    id: 'mental_health',
    label: 'Programme santé mentale',
    description: 'Investir dans les services de santé mentale pour améliorer la productivité.',
    category: 'health',
    cost: 2,
    permanentEffects: { unemployment: -0.3, popularity: 2 },
    completionBonus: { popularity: 4, confidence: 2 },
    icon: '🧠',
  },
  {
    id: 'biotech_research',
    label: 'Recherche biotechnologique',
    description: 'Développer l\'industrie pharmaceutique nationale.',
    category: 'health',
    cost: 5,
    prerequisite: (c) => c.gdp > 200,
    prerequisiteLabel: 'PIB > 200 Md$',
    permanentEffects: { gdpGrowth: 0.5, confidence: 2 },
    completionBonus: { confidence: 6, gdpGrowth: 0.3 },
    icon: '🧬',
  },
];

export const PROJECT_CATEGORY_LABELS: Record<Project['category'], string> = {
  energy: 'Énergie',
  education: 'Éducation',
  infrastructure: 'Infrastructure',
  digital: 'Numérique',
  health: 'Santé',
};

export const PROJECT_CATEGORY_COLORS: Record<Project['category'], string> = {
  energy: 'text-yellow-400',
  education: 'text-blue-400',
  infrastructure: 'text-orange-400',
  digital: 'text-purple-400',
  health: 'text-green-400',
};
