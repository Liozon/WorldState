import React, { useState } from 'react';
import { useGameStore } from './store/gameStore';
import { CountrySelect } from './components/CountrySelect';
import { Dashboard } from './components/Dashboard';
import { DecisionPanel } from './components/DecisionPanel';
import { WorldMap } from './components/WorldMap';
import { NewsFlash } from './components/NewsFlash';
import { AIReactions } from './components/AIReactions';
import { GameOver } from './components/GameOver';
import { Glossary } from './components/Glossary';
import { HistoryChart } from './components/HistoryChart';
import { GlobalMarketsPanel } from './components/GlobalMarketsPanel';

function PlayingLayout() {
  const [showGlossary, setShowGlossary] = useState(false);

  return (
    <div className="min-h-screen bg-gray-900 p-4">
      {showGlossary && <Glossary onClose={() => setShowGlossary(false)} />}
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-black text-white">
            🌍 <span className="text-blue-400">World</span> State
          </h1>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowGlossary(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 border border-gray-700 text-gray-300 hover:text-white hover:border-gray-500 transition-colors text-sm"
            >
              📖 Lexique
            </button>
            <span className="text-gray-500 text-xs">Simulation géopolitique</span>
          </div>
        </header>

        {/* News Flash */}
        <div className="mb-4">
          <NewsFlash />
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Left column: Dashboard */}
          <div className="space-y-4">
            <Dashboard />
            <HistoryChart />
          </div>

          {/* Center column: Map + Reactions */}
          <div className="space-y-4">
            <WorldMap />
            <GlobalMarketsPanel />
            <AIReactions />
          </div>

          {/* Right column: Decisions */}
          <div>
            <DecisionPanel />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const phase = useGameStore((s) => s.phase);

  if (phase === 'select') return <CountrySelect />;
  if (phase === 'gameover') return <GameOver />;
  return <PlayingLayout />;
}
