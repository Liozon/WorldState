import React from 'react';
import { loadGameHistory, GameRecord } from '../engine/gameHistory';

const RANK_COLORS: Record<string, string> = {
  S: 'text-yellow-400 bg-yellow-900',
  A: 'text-green-400 bg-green-900',
  B: 'text-blue-400 bg-blue-900',
  C: 'text-amber-400 bg-amber-900',
  D: 'text-orange-400 bg-orange-900',
  F: 'text-red-400 bg-red-900',
};

const REASON_LABELS: Record<string, string> = {
  confidence_collapse: 'Effondrement de confiance',
  debt_spiral: 'Spirale de la dette',
  hyperinflation: 'Hyperinflation',
  default: 'Défaut souverain',
  revolution: 'Révolution',
  victory: 'Victoire',
};

interface HistoryScreenProps {
  onClose: () => void;
}

export function HistoryScreen({ onClose }: HistoryScreenProps) {
  const history = loadGameHistory();
  const bestScore = history.length > 0 ? Math.max(...history.map(h => h.score)) : 0;
  const bestGame = history.find(h => h.score === bestScore);

  return (
    <div className="fixed inset-0 z-50 bg-gray-900 flex flex-col">
      <div className="flex items-center justify-between p-6 border-b border-gray-700">
        <div>
          <h2 className="text-2xl font-black text-white">📜 Historique des parties</h2>
          <p className="text-gray-400 text-sm">{history.length} partie(s) jouée(s)</p>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-white text-3xl">×</button>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {history.length === 0 ? (
          <div className="text-center text-gray-500 py-20">
            <div className="text-5xl mb-4">🎮</div>
            <p>Aucune partie terminée pour l'instant.</p>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto space-y-3">
            {/* Best score */}
            {bestGame && (
              <div className="bg-yellow-950 border border-yellow-700 rounded-xl p-4 mb-6">
                <div className="text-yellow-400 text-xs font-bold uppercase mb-1">🏆 Meilleur score</div>
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{bestGame.countryFlag}</span>
                  <div>
                    <div className="text-white font-bold">{bestGame.countryName}</div>
                    <div className="text-yellow-300 font-black text-xl">{bestScore} pts</div>
                  </div>
                </div>
              </div>
            )}

            {[...history].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((record: GameRecord) => (
              <div key={record.id} className="bg-gray-800 rounded-xl p-4 border border-gray-700 flex items-center gap-4">
                <span className="text-3xl shrink-0">{record.countryFlag}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-white font-semibold text-sm">{record.countryName}</span>
                    <span className={`text-xs px-2 py-0.5 rounded font-bold ${RANK_COLORS[record.rank] ?? 'text-gray-400 bg-gray-700'}`}>
                      {record.rank}
                    </span>
                  </div>
                  <div className="text-gray-400 text-xs">{REASON_LABELS[record.reason] ?? record.reason}</div>
                  <div className="text-gray-500 text-xs">{record.date} · Tour {record.turns} · {record.objectivesCompleted}/3 objectifs{record.difficulty ? ` · ${record.difficulty === 'easy' ? '🌱 Facile' : record.difficulty === 'hard' ? '🔥 Difficile' : '⚖️ Normal'}` : ''}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-white font-black text-lg">{record.score}</div>
                  <div className="text-gray-500 text-xs">pts</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
