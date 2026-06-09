import React, { useState } from 'react';
import { CountryId, Difficulty } from '../engine/types';
import { INITIAL_COUNTRIES, COUNTRY_IDS } from '../engine/countries';
import { useGameStore } from '../store/gameStore';
import { HistoryScreen } from './HistoryScreen';

const TIER_LABELS = {
  hyperpuissance: { label: 'Hyperpuissance', color: 'bg-purple-700 text-purple-200' },
  puissance: { label: 'Puissance', color: 'bg-blue-700 text-blue-200' },
  emergent: { label: 'Émergent', color: 'bg-amber-700 text-amber-200' },
  petit_etat: { label: 'Petit État', color: 'bg-gray-600 text-gray-200' },
};

const DIFFICULTY: Record<string, { label: string; color: string }> = {
  hyperpuissance: { label: 'Facile', color: 'text-green-400' },
  puissance: { label: 'Normal', color: 'text-amber-400' },
  emergent: { label: 'Difficile', color: 'text-orange-400' },
  petit_etat: { label: 'Expert', color: 'text-red-400' },
};

const DIFFICULTY_OPTIONS: { id: Difficulty; label: string; desc: string; activeClass: string }[] = [
  { id: 'easy', label: '🌱 Facile', desc: 'Crises plus tolérantes, +1 capital diplomatique, IA moins agressive', activeClass: 'border-green-500 bg-green-950/50 text-green-300' },
  { id: 'normal', label: '⚖️ Normal', desc: "L'expérience équilibrée", activeClass: 'border-blue-500 bg-blue-950/50 text-blue-300' },
  { id: 'hard', label: '🔥 Difficile', desc: 'Seuils stricts, +30% d\'événements, score ×1.5', activeClass: 'border-red-500 bg-red-950/50 text-red-300' },
];

export function CountrySelect() {
  const startGame = useGameStore((s) => s.startGame);
  const [showHistory, setShowHistory] = useState(false);
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');
  const [expertMode, setExpertMode] = useState(false);

  return (
    <div className="min-h-screen starfield-bg flex flex-col items-center justify-center p-6">
      {showHistory && <HistoryScreen onClose={() => setShowHistory(false)} />}
      <div className="max-w-5xl w-full">
        {/* Title */}
        <div className="text-center mb-10">
          <h1 className="text-5xl font-black text-white mb-2">
            🌍 <span className="text-blue-400">World</span> State
          </h1>
          <p className="text-gray-400 text-lg">
            Simulation géopolitique & économique
          </p>
          <p className="text-gray-500 text-sm mt-2">
            Dirigez un pays à travers les crises mondiales. Chaque décision a des conséquences.
          </p>
          <button
            onClick={() => setShowHistory(true)}
            className="mt-4 px-4 py-2 rounded-lg bg-gray-800 border border-gray-700 text-gray-300 hover:text-white hover:border-gray-500 transition-colors text-sm"
          >
            📜 Historique
          </button>
        </div>

        {/* Difficulty selection */}
        <div className="mb-6">
          <h2 className="text-center text-gray-300 text-sm font-semibold mb-3">Difficulté</h2>
          <div className="flex justify-center gap-3 flex-wrap">
            {DIFFICULTY_OPTIONS.map(opt => (
              <button
                key={opt.id}
                onClick={() => setDifficulty(opt.id)}
                className={`px-4 py-2 rounded-xl border text-sm font-semibold transition-all w-56 text-left ${
                  difficulty === opt.id ? `${opt.activeClass} shadow-lg shadow-blue-500/20` : 'border-gray-700 bg-gray-800 text-gray-400 hover:border-gray-500'
                }`}
              >
                <div>{opt.label}</div>
                <div className="text-xs font-normal text-gray-500 mt-0.5">{opt.desc}</div>
              </button>
            ))}
          </div>
          <label className="flex items-center justify-center gap-2 mt-4 text-sm text-gray-400 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={expertMode}
              onChange={e => setExpertMode(e.target.checked)}
              className="accent-blue-500"
            />
            Mode expert (tout débloqué)
          </label>
        </div>

        {/* Country Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {COUNTRY_IDS.map((id: CountryId) => {
            const c = INITIAL_COUNTRIES[id];
            const tier = TIER_LABELS[c.tier];
            const diff = DIFFICULTY[c.tier];

            return (
              <button
                key={id}
                onClick={() => startGame(id, difficulty, expertMode)}
                className="bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-blue-500 rounded-xl p-4 text-left transition-all duration-200 hover:scale-105 group"
              >
                <div className="text-4xl mb-2">{c.flag}</div>
                <h3 className="text-white font-bold text-lg mb-1">{c.name}</h3>
                <div className="flex items-center gap-2 mb-3">
                  <span className={`text-xs px-2 py-0.5 rounded ${tier.color}`}>
                    {tier.label}
                  </span>
                  <span className={`text-xs font-medium ${diff.color}`}>
                    {diff.label}
                  </span>
                </div>

                <div className="space-y-1 text-xs text-gray-400">
                  <div className="flex justify-between">
                    <span>PIB</span>
                    <span className="text-gray-200">{c.gdp.toLocaleString()} Md$</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Inflation</span>
                    <span className={c.inflation < 5 ? 'text-green-400' : c.inflation < 15 ? 'text-amber-400' : 'text-red-400'}>
                      {c.inflation.toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Chômage</span>
                    <span className={c.unemployment < 8 ? 'text-green-400' : c.unemployment < 15 ? 'text-amber-400' : 'text-red-400'}>
                      {c.unemployment.toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Note</span>
                    <span className="text-blue-300">{c.creditRating}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Confiance</span>
                    <span className={c.confidence > 60 ? 'text-green-400' : c.confidence > 40 ? 'text-amber-400' : 'text-red-400'}>
                      {c.confidence}/100
                    </span>
                  </div>
                </div>

                <div className="mt-3 text-center text-blue-400 text-xs group-hover:text-blue-300 font-medium">
                  Sélectionner →
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer note */}
        <p className="text-center text-gray-500 text-xs mt-6">
          Fonctionne sans clé API (mode dégradé). Ajoutez <code className="bg-gray-800 px-1 rounded">ANTHROPIC_API_KEY</code> pour les réactions IA en temps réel.
        </p>
      </div>
    </div>
  );
}
