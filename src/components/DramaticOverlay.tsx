import React, { useEffect, useState, useRef } from 'react';
import { useGameStore } from '../store/gameStore';

type OverlayType = 'victory' | 'crisis' | 'disaster' | null;

interface OverlayState {
  type: OverlayType;
  title?: string;
  subtitle?: string;
}

export function DramaticOverlay() {
  const [overlay, setOverlay] = useState<OverlayState>({ type: null });
  const victoryAchieved = useGameStore(s => s.victoryAchieved);
  const completedObjectives = useGameStore(s => s.completedObjectives);
  const activeCrises = useGameStore(s => s.activeCrises);
  const turnSummary = useGameStore(s => s.turnSummary);

  const prevObjectivesRef = useRef<string[]>([]);
  const prevCrisesRef = useRef<string[]>([]);
  const prevCrisesSeverityRef = useRef<Record<string, string>>({});
  const prevEventRef = useRef<string | null>(null);

  // Victory moment: new objective completed
  useEffect(() => {
    const newlyCompleted = completedObjectives.filter(
      id => !prevObjectivesRef.current.includes(id)
    );
    if (newlyCompleted.length > 0) {
      setOverlay({
        type: 'victory',
        title: '🏆 OBJECTIF ACCOMPLI',
        subtitle: newlyCompleted[0],
      });
      setTimeout(() => setOverlay({ type: null }), 2000);
    }
    prevObjectivesRef.current = completedObjectives;
  }, [completedObjectives]);

  // Crisis escalation: orange → red
  useEffect(() => {
    if (!activeCrises) return;
    const newCritical = activeCrises.filter(c => {
      const prevSeverity = prevCrisesSeverityRef.current[c.id];
      return c.severity === 'critical' && prevSeverity === 'warning';
    });
    if (newCritical.length > 0) {
      setOverlay({
        type: 'crisis',
        title: '⚠️ ALERTE CRITIQUE',
        subtitle: newCritical[0].title,
      });
      setTimeout(() => setOverlay({ type: null }), 1500);
    }
    const newMap: Record<string, string> = {};
    activeCrises.forEach(c => { newMap[c.id] = c.severity; });
    prevCrisesSeverityRef.current = newMap;
  }, [activeCrises]);

  // Disaster event: catastrophic events
  useEffect(() => {
    if (!turnSummary?.eventTitle) return;
    const disasterKeywords = ['crise', 'effondrement', 'pandémie', 'catastrophe', 'choc', 'krach'];
    const title = turnSummary.eventTitle.toLowerCase();
    const isDisaster = disasterKeywords.some(k => title.includes(k));
    if (isDisaster && turnSummary.eventTitle !== prevEventRef.current) {
      setOverlay({
        type: 'disaster',
        title: turnSummary.eventTitle.toUpperCase(),
        subtitle: 'Événement catastrophique mondial',
      });
      setTimeout(() => setOverlay({ type: null }), 2000);
    }
    prevEventRef.current = turnSummary?.eventTitle ?? null;
  }, [turnSummary?.eventTitle]);

  if (!overlay.type) return null;

  return (
    <>
      <style>{`
        @keyframes screenShake {
          0%, 100% { transform: translate(0, 0); }
          10% { transform: translate(-4px, -2px); }
          20% { transform: translate(4px, 2px); }
          30% { transform: translate(-4px, 2px); }
          40% { transform: translate(4px, -2px); }
          50% { transform: translate(-2px, 4px); }
          60% { transform: translate(2px, -4px); }
          70% { transform: translate(-4px, -2px); }
          80% { transform: translate(4px, 2px); }
          90% { transform: translate(-2px, 2px); }
        }
        .screen-shake {
          animation: screenShake 0.5s ease-in-out;
        }
      `}</style>
      <div
        className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center pointer-events-none ${
          overlay.type === 'crisis' ? 'screen-shake' : ''
        } ${
          overlay.type === 'victory'
            ? 'bg-green-900 bg-opacity-80'
            : overlay.type === 'crisis'
            ? 'bg-red-900 bg-opacity-75'
            : 'bg-black bg-opacity-90'
        }`}
      >
        {overlay.type === 'victory' && (
          <div className="text-center animate-bounce">
            <div className="text-6xl mb-4">🏆</div>
            <div className="text-4xl font-black text-green-300 mb-2">OBJECTIF ACCOMPLI</div>
            {overlay.subtitle && (
              <div className="text-xl text-green-400 max-w-md text-center px-4">{overlay.subtitle}</div>
            )}
          </div>
        )}
        {overlay.type === 'crisis' && (
          <div className="text-center animate-pulse">
            <div className="text-6xl mb-4">⚠️</div>
            <div className="text-4xl font-black text-red-300 mb-2">ALERTE CRITIQUE</div>
            {overlay.subtitle && (
              <div className="text-xl text-red-400 max-w-md text-center px-4">{overlay.subtitle}</div>
            )}
          </div>
        )}
        {overlay.type === 'disaster' && (
          <div className="text-center">
            <div className="text-3xl font-black text-red-500 mb-4 animate-pulse">
              🌍 ÉVÉNEMENT MONDIAL
            </div>
            <div className="text-5xl font-black text-white mb-2 px-8 text-center leading-tight">
              {overlay.title}
            </div>
            {overlay.subtitle && (
              <div className="text-lg text-gray-400 mt-2">{overlay.subtitle}</div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
