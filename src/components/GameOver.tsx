import React, { useEffect } from 'react';
import { useGameState } from '../hooks/useGameState';
import { useGameStore } from '../store/gameStore';
import { GameOverReason } from '../engine/types';
import { COUNTRY_OBJECTIVES } from '../engine/objectives';
import { saveGameRecord, getRank as getHistoryRank } from '../engine/gameHistory';
import { DIFFICULTY_LABELS, DIFFICULTY_SCORE_MULTIPLIER } from '../engine/types';

function getRank(score: number): { rank: string; color: string } {
  if (score < 200) return { rank: 'F', color: 'text-red-500' };
  if (score < 400) return { rank: 'D', color: 'text-orange-500' };
  if (score < 600) return { rank: 'C', color: 'text-yellow-500' };
  if (score < 900) return { rank: 'B', color: 'text-blue-400' };
  if (score < 1200) return { rank: 'A', color: 'text-green-400' };
  return { rank: 'S', color: 'text-yellow-300' };
}

const GAME_OVER_DATA: Record<GameOverReason, { title: string; icon: string; explanation: string; color: string }> = {
  confidence_collapse: {
    title: 'Effondrement de la confiance',
    icon: '📉',
    explanation: 'La confiance des marchés et des citoyens dans votre gouvernement a atteint un niveau critique. Les fuites de capitaux s\'accélèrent, la devise s\'effondre. Historiquement, c\'est ce qui a précédé la crise argentine de 2001 et la crise asiatique de 1997.',
    color: 'border-red-500',
  },
  debt_spiral: {
    title: 'Spirale de la dette',
    icon: '🌀',
    explanation: 'Votre ratio dette/PIB a dépassé le point de non-retour. Les créanciers exigent des taux prohibitifs, créant une spirale auto-entretenue. La Grèce (2010-2015) a vécu cette situation, nécessitant un plan de sauvetage sans précédent de la zone euro.',
    color: 'border-orange-500',
  },
  hyperinflation: {
    title: 'Hyperinflation',
    icon: '🔥',
    explanation: 'L\'inflation a dépassé le seuil de 50% mensuel définissant l\'hyperinflation selon Cagan. La monnaie a perdu toute fonction de réserve de valeur. Comme au Zimbabwe (2008) ou dans l\'Allemagne de Weimar (1923), l\'économie monétaire s\'est effondrée.',
    color: 'border-red-600',
  },
  default: {
    title: 'Défaut souverain',
    icon: '💥',
    explanation: 'Votre pays est en défaut sur sa dette souveraine. Les accès aux marchés financiers internationaux sont coupés. Comme l\'Argentine en 2001 ou la Russie en 1998, votre pays entame une douloureuse restructuration.',
    color: 'border-amber-500',
  },
  revolution: {
    title: 'Révolution populaire',
    icon: '✊',
    explanation: 'Votre popularité est restée désespérément basse pendant trop longtemps. Les protestations ont dégénéré en instabilité politique. L\'histoire regorge d\'exemples : la Révolution tunisienne (2011), les Gilets Jaunes (2018-2019), ou les émeutes en Grèce (2010).',
    color: 'border-purple-500',
  },
  election_lost: {
    title: 'Défaite électorale',
    icon: '🗳️',
    explanation: 'Votre popularité s\'est effondrée et le peuple vous a renversé aux urnes. Incapable de former une coalition stable, le gouvernement a chuté. La démocratie a parlé.',
    color: 'border-blue-600',
  },
};

export function GameOver() {
  const { gameOverReason, history, playerCountry, resetGame, year, turn } = useGameState();
  const score = useGameStore(s => s.score);
  const completedObjectives = useGameStore(s => s.completedObjectives);
  const storePlayerCountry = useGameStore(s => s.playerCountry);
  const difficulty = useGameStore(s => s.difficulty ?? 'normal');

  useEffect(() => {
    if (gameOverReason && playerCountry) {
      saveGameRecord({
        countryId: storePlayerCountry,
        countryName: playerCountry.name,
        countryFlag: playerCountry.flag,
        turns: turn,
        score,
        rank: getHistoryRank(score),
        reason: gameOverReason,
        objectivesCompleted: completedObjectives.length,
        difficulty,
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!gameOverReason || !playerCountry) return null;

  const data = GAME_OVER_DATA[gameOverReason];
  const last5 = history.slice(-5);
  const { rank, color: rankColor } = getRank(score);
  const objectives = COUNTRY_OBJECTIVES[storePlayerCountry];
  const allObjectives = objectives ? [objectives.main, objectives.secondary, objectives.bonus] : [];

  // Simple mini indicators from player
  const indicators = [
    { label: 'Confiance', value: playerCountry.confidence, max: 100 },
    { label: 'Inflation', value: Math.min(playerCountry.inflation, 50), max: 50 },
    { label: 'Dette/PIB', value: Math.min(playerCountry.debtRatio, 200), max: 200 },
  ];

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-6">
      <div className="max-w-2xl w-full">
        <div className={`bg-gray-800 rounded-2xl border-2 ${data.color} p-8`}>
          {/* Header */}
          <div className="text-center mb-6">
            <div className="text-6xl mb-3">{data.icon}</div>
            <h1 className="text-3xl font-black text-white mb-1">Fin de Partie</h1>
            <h2 className="text-xl font-bold text-red-400 mb-2">{data.title}</h2>
            <div className="text-gray-400 text-sm">
              {playerCountry.flag} {playerCountry.name} — Q{Math.ceil((turn % 4) || 4)} {year} — Tour {turn}
            </div>
            <div className="text-gray-400 text-xs mt-1">
              Difficulté : <span className="text-white font-semibold">{DIFFICULTY_LABELS[difficulty]}</span>
              {DIFFICULTY_SCORE_MULTIPLIER[difficulty] !== 1 && (
                <span className="text-amber-400 font-semibold"> (score ×{DIFFICULTY_SCORE_MULTIPLIER[difficulty]})</span>
              )}
            </div>
          </div>

          {/* Score & Rank */}
          <div className="flex items-center justify-center gap-6 bg-gray-900 rounded-xl p-4 mb-6">
            <div className="text-center">
              <div className="text-4xl font-black text-amber-400">{score}</div>
              <div className="text-xs text-gray-400 mt-1">points</div>
            </div>
            <div className="w-px h-12 bg-gray-700" />
            <div className="text-center">
              <div className={`text-5xl font-black ${rankColor}`}>{rank}</div>
              <div className="text-xs text-gray-400 mt-1">rang</div>
            </div>
          </div>

          {/* Objectives summary */}
          {allObjectives.length > 0 && (
            <div className="mb-6">
              <h3 className="text-white font-bold mb-2">Objectifs</h3>
              <div className="space-y-1">
                {allObjectives.map((obj) => {
                  const done = completedObjectives.includes(obj.id);
                  return (
                    <div key={obj.id} className={`flex items-center gap-2 p-2 rounded-lg text-sm ${done ? 'bg-green-900 bg-opacity-30' : 'bg-gray-900'}`}>
                      <span>{done ? '✅' : '❌'}</span>
                      <span className={done ? 'text-green-400' : 'text-gray-500'}>{obj.label}</span>
                      <span className={`ml-auto text-xs ${done ? 'text-green-400' : 'text-gray-600'}`}>+{obj.points} pts</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Explanation */}
          <div className="bg-gray-700 rounded-lg p-4 mb-6 text-gray-300 text-sm leading-relaxed">
            {data.explanation}
          </div>

          {/* Final Stats */}
          <div className="mb-6">
            <h3 className="text-white font-bold mb-3">Indicateurs finaux</h3>
            <div className="space-y-3">
              {indicators.map((ind) => (
                <div key={ind.label}>
                  <div className="flex justify-between text-sm text-gray-400 mb-1">
                    <span>{ind.label}</span>
                    <span className="text-white">{ind.value.toFixed(1)}</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div
                      className="h-2 rounded-full bg-red-500"
                      style={{ width: `${(ind.value / ind.max) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent History */}
          {last5.length > 0 && (
            <div className="mb-6">
              <h3 className="text-white font-bold mb-3">Dernières décisions</h3>
              <div className="space-y-1">
                {last5.map((entry, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-gray-400">
                    <span className={entry.type === 'decision' ? 'text-blue-400' : entry.type === 'event' ? 'text-amber-400' : 'text-green-400'}>
                      {entry.type === 'decision' ? '▶' : entry.type === 'event' ? '⚡' : '⏳'}
                    </span>
                    <span>Q{entry.quarter} {entry.year}:</span>
                    <span className="text-gray-300">{entry.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Replay Button */}
          <button
            onClick={resetGame}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl transition-colors text-lg shadow-lg shadow-blue-500/30"
          >
            Rejouer
          </button>
        </div>
      </div>
    </div>
  );
}
