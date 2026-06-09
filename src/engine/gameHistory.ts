export interface GameRecord {
  id: string;
  date: string;
  countryId: string;
  countryName: string;
  countryFlag: string;
  turns: number;
  score: number;
  rank: string;
  reason: string; // game over reason or 'victory'
  objectivesCompleted: number;
  difficulty?: string; // 'easy' | 'normal' | 'hard'
}

const STORAGE_KEY = 'worldstate_history';

export function saveGameRecord(record: Omit<GameRecord, 'id' | 'date'>): void {
  const history = loadGameHistory();
  const newRecord: GameRecord = {
    ...record,
    id: crypto.randomUUID(),
    date: new Date().toLocaleDateString('fr-FR'),
  };
  history.unshift(newRecord);
  // Keep only last 20 games
  const trimmed = history.slice(0, 20);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
}

export function loadGameHistory(): GameRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function getRank(score: number): string {
  if (score >= 1200) return 'S';
  if (score >= 900) return 'A';
  if (score >= 600) return 'B';
  if (score >= 400) return 'C';
  if (score >= 200) return 'D';
  return 'F';
}
