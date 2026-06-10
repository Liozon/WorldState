import React, { useState, useEffect, useRef } from 'react';
import { useGameStore } from './store/gameStore';
import { CountrySelect } from './components/CountrySelect';
import { Dashboard } from './components/Dashboard';
import { WorldMap } from './components/WorldMap';
import { NewsFlash } from './components/NewsFlash';
import { GameOver } from './components/GameOver';
import { Glossary } from './components/Glossary';
import { HistoryChart } from './components/HistoryChart';
import { WorldPanel } from './components/WorldPanel';
import { ObjectivesPanel } from './components/ObjectivesPanel';
import { EventChoiceModal } from './components/EventChoiceModal';
import { Tutorial } from './components/Tutorial';
import { TurnSummaryModal } from './components/TurnSummaryModal';
import { ActionTabs } from './components/ActionTabs';
import { AdvisorHint } from './components/AdvisorHint';
import { ChainEventModal } from './components/ChainEventModal';
import { CrisisAlertPanel } from './components/CrisisAlert';
import { DramaticOverlay } from './components/DramaticOverlay';
import { ElectionModal } from './components/ElectionModal';
import { AIProposalModal } from './components/AIProposalModal';

function PhaseIndicator() {
  const gamePhase = useGameStore(s => (s as any).gamePhase ?? 1);
  const turn = useGameStore(s => s.turn);

  const phases = [
    { phase: 1, label: 'Stabilisation', maxTurn: 8 },
    { phase: 2, label: 'Expansion', maxTurn: 20 },
    { phase: 3, label: 'Endgame', maxTurn: Infinity },
  ];
  const current = phases.find(p => p.phase === gamePhase) ?? phases[0];
  const prevMax = gamePhase > 1 ? phases[gamePhase - 2].maxTurn : 0;
  const turnInPhase = turn - prevMax;
  const phaseDuration = current.maxTurn === Infinity ? '∞' : current.maxTurn - prevMax;
  const dots = current.maxTurn === Infinity ? 5 : current.maxTurn - prevMax;
  const filled = Math.min(dots, turnInPhase);

  return (
    <div className={`flex items-center gap-2 text-sm px-3 py-1.5 rounded-lg border ${gamePhase === 1 ? 'border-blue-700 bg-blue-950/40' : gamePhase === 2 ? 'border-amber-700 bg-amber-950/40' : 'border-red-700 bg-red-950/40'}`}>
      <span className="text-gray-300">
        Phase {gamePhase} : <span className={`font-bold ${gamePhase === 1 ? 'text-blue-400' : gamePhase === 2 ? 'text-amber-400' : 'text-red-400'}`}>{current.label}</span>
      </span>
      <span className="text-gray-600 font-mono text-xs">
        {'●'.repeat(Math.min(filled, 5))}{'○'.repeat(Math.max(0, Math.min(5, dots) - Math.min(filled, 5)))}
      </span>
      <span className="text-gray-500 text-xs">Tour {turnInPhase}/{phaseDuration}</span>
    </div>
  );
}

function ElectionCountdown() {
  const turn = useGameStore(s => s.turn);
  const nextElectionTurn = useGameStore(s => s.nextElectionTurn ?? 8);
  const popularity = useGameStore(s => s.countries[s.playerCountry]?.popularity ?? 50);
  const cohabitation = useGameStore(s => s.cohabitation);

  const turnsUntil = nextElectionTurn - turn;
  if (turnsUntil <= 0) return null;

  const isWarning = turnsUntil < 4 && popularity < 45;
  const colorClass = isWarning ? 'text-yellow-400 border-yellow-600 bg-yellow-950/30' : 'text-gray-400 border-gray-700 bg-gray-800/50';

  return (
    <div className={`flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg border ${colorClass}`}>
      <span>🗳️</span>
      <span>Élections dans <span className="font-bold">{turnsUntil}</span> tour{turnsUntil > 1 ? 's' : ''}</span>
      {cohabitation && (
        <span className="text-amber-400 ml-1" title={`Cohabitation: ${cohabitation.turnsLeft} tours restants`}>🏛️ {cohabitation.turnsLeft}</span>
      )}
    </div>
  );
}

function PlayingLayout() {
  const [showGlossary, setShowGlossary] = useState(false);
  const player = useGameStore(s => s.countries[s.playerCountry]);
  const victoryAchieved = useGameStore(s => s.victoryAchieved);
  const [showVictoryBanner, setShowVictoryBanner] = useState(false);
  const prevVictory = useRef(false);

  useEffect(() => {
    if (victoryAchieved && !prevVictory.current) {
      setShowVictoryBanner(true);
      prevVictory.current = true;
      setTimeout(() => setShowVictoryBanner(false), 5000);
    }
  }, [victoryAchieved]);

  return (
    <div className="min-h-screen starfield-bg p-4">
      <EventChoiceModal />
      <TurnSummaryModal />
      <ChainEventModal />
      <ElectionModal />
      <AIProposalModal />
      <DramaticOverlay />
      <Tutorial />
      {showGlossary && <Glossary onClose={() => setShowGlossary(false)} />}
      {showVictoryBanner && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-yellow-500 text-black px-6 py-3 rounded-xl font-bold text-lg shadow-2xl animate-bounce">
          Tous les objectifs accomplis ! Le jeu continue...
        </div>
      )}
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-black text-white">
              🌍 <span className="text-blue-400">World</span> State
            </h1>
            {player && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-800/80 border border-gray-700">
                <span className="text-xl">{player.flag}</span>
                <span className="text-white text-sm font-semibold">{player.name}</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-3">
            <ElectionCountdown />
            <PhaseIndicator />
            <button
              onClick={() => setShowGlossary(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 border border-gray-700 text-gray-300 hover:text-white hover:border-gray-500 transition-colors text-sm"
            >
              📖 Lexique
            </button>
          </div>
        </header>

        {/* Conseiller */}
        <div className="mb-3">
          <AdvisorHint />
        </div>

        {/* News Flash */}
        <div className="mb-4">
          <NewsFlash />
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Left column: Dashboard */}
          <div className="space-y-4">
            <CrisisAlertPanel />
            <Dashboard />
            <HistoryChart />
          </div>

          {/* Center column: Map + tabbed world panel */}
          <div className="space-y-4">
            <WorldMap />
            <WorldPanel />
          </div>

          {/* Right column: Objectives (pinned) + tabbed actions */}
          <div className="space-y-4">
            <ObjectivesPanel />
            <ActionTabs />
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
