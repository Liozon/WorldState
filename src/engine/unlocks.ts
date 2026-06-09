export type Feature = 'decisions' | 'diplomacy' | 'projects' | 'territories' | 'alliances';

export const FEATURE_UNLOCK_TURN: Record<Feature, number> = {
  decisions: 1,
  diplomacy: 3,
  projects: 5,
  territories: 7,
  alliances: 7,
};

export const FEATURE_LABELS: Record<Feature, string> = {
  decisions: 'Décisions',
  diplomacy: 'Diplomatie',
  projects: 'Projets',
  territories: 'Territoires',
  alliances: 'Alliances',
};

export function isFeatureUnlocked(feature: Feature, turn: number, expertMode: boolean): boolean {
  if (expertMode) return true;
  return turn >= FEATURE_UNLOCK_TURN[feature];
}

/** Features that unlock exactly on this turn (for toast notifications). */
export function featuresUnlockedAtTurn(turn: number): Feature[] {
  return (Object.keys(FEATURE_UNLOCK_TURN) as Feature[]).filter(
    f => FEATURE_UNLOCK_TURN[f] === turn && FEATURE_UNLOCK_TURN[f] > 1
  );
}
