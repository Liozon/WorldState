import React from 'react';
import { useGameStore } from './store/gameStore';
import { CountrySelect } from './components/CountrySelect';
import { Dashboard } from './components/Dashboard';
import { DecisionPanel } from './components/DecisionPanel';
import { WorldMap } from './components/WorldMap';
import { NewsFlash } from './components/NewsFlash';
import { AIReactions } from './components/AIReactions';
import { GameOver } from './components/GameOver';

function PlayingLayout() {
  return (
    <div className="min-h-screen bg-gray-900 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-black text-white">
            🌍 <span className="text-blue-400">World</span> State
          </h1>
          <span className="text-gray-500 text-xs">Simulation géopolitique</span>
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
          </div>

          {/* Center column: Map + Reactions */}
          <div className="space-y-4">
            <WorldMap />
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
