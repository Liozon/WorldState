import React, { useState, useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import { DecisionPanel } from './DecisionPanel';
import { ProjectsPanel } from './ProjectsPanel';
import { DiplomacyPanel } from './DiplomacyPanel';
import { AlliancePanel } from './AlliancePanel';
import { TerritoryPanel } from './TerritoryPanel';
import { isFeatureUnlocked, FEATURE_UNLOCK_TURN, Feature } from '../engine/unlocks';

type TabId = 'actions' | 'projects' | 'diplomacy' | 'territories';

interface TabDef {
  id: TabId;
  label: string;
  feature: Feature;
  accent: string; // border accent for the active tab strip
}

const TABS: TabDef[] = [
  { id: 'actions', label: '🎯 Actions', feature: 'decisions', accent: 'border-blue-400' },
  { id: 'projects', label: '🏛️ Projets', feature: 'projects', accent: 'border-cyan-400' },
  { id: 'diplomacy', label: '🌐 Diplomatie', feature: 'diplomacy', accent: 'border-purple-400' },
  { id: 'territories', label: '🗺️ Territoires', feature: 'territories', accent: 'border-amber-400' },
];

const ACCENT_STRIP: Record<TabId, string> = {
  actions: 'bg-blue-500',
  projects: 'bg-cyan-500',
  diplomacy: 'bg-purple-500',
  territories: 'bg-amber-500',
};

const FEATURE_TOAST_LABELS: Partial<Record<Feature, string>> = {
  diplomacy: '🔓 Nouvelle fonctionnalité : Diplomatie ! Cliquez pour découvrir',
  projects: '🔓 Nouvelle fonctionnalité : Projets nationaux ! Cliquez pour découvrir',
  territories: '🔓 Nouvelles fonctionnalités : Territoires & Alliances ! Cliquez pour découvrir',
};

export function ActionTabs() {
  const [tab, setTab] = useState<TabId>('actions');
  const turn = useGameStore(s => s.turn);
  const expertMode = useGameStore(s => s.expertMode);
  const diplomaticCapital = useGameStore(s => s.diplomaticCapital);
  const activeProject = useGameStore(s => s.activeProject);
  const territories = useGameStore(s => s.territories);
  const player = useGameStore(s => s.countries[s.playerCountry]);
  const [toast, setToast] = useState<{ text: string; tab: TabId } | null>(null);

  // Toast on feature unlock
  useEffect(() => {
    if (expertMode) return;
    const newlyUnlocked = (Object.keys(FEATURE_UNLOCK_TURN) as Feature[]).filter(
      f => FEATURE_UNLOCK_TURN[f] === turn && FEATURE_UNLOCK_TURN[f] > 1
    );
    const first = newlyUnlocked.find(f => FEATURE_TOAST_LABELS[f]);
    if (first) {
      const targetTab: TabId = first === 'diplomacy' ? 'diplomacy' : first === 'projects' ? 'projects' : 'territories';
      setToast({ text: FEATURE_TOAST_LABELS[first]!, tab: targetTab });
      const t = setTimeout(() => setToast(null), 6000);
      return () => clearTimeout(t);
    }
  }, [turn, expertMode]);

  // If the active tab becomes locked (e.g. after restart), fall back to actions
  const activeDef = TABS.find(t => t.id === tab)!;
  const activeUnlocked = isFeatureUnlocked(activeDef.feature, turn, expertMode);
  useEffect(() => {
    if (!activeUnlocked) setTab('actions');
  }, [activeUnlocked]);

  const claimable = Object.values(territories).some(t => t.contested) && (player?.militaryStrength ?? 0) >= 40;

  const badges: Record<TabId, boolean> = {
    actions: false,
    projects: isFeatureUnlocked('projects', turn, expertMode) && !activeProject,
    diplomacy: isFeatureUnlocked('diplomacy', turn, expertMode) && diplomaticCapital >= 5,
    territories: isFeatureUnlocked('territories', turn, expertMode) && claimable,
  };

  return (
    <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden relative">
      {toast && (
        <button
          onClick={() => { setTab(toast.tab); setToast(null); }}
          className="absolute top-10 left-2 right-2 z-20 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-3 py-2 rounded-lg shadow-lg shadow-indigo-500/30 animate-in text-left"
        >
          {toast.text}
        </button>
      )}

      {/* Accent strip */}
      <div className={`h-1 ${ACCENT_STRIP[tab]}`} />

      {/* Tab bar */}
      <div className="flex border-b border-gray-700">
        {TABS.map(t => {
          const unlocked = isFeatureUnlocked(t.feature, turn, expertMode);
          const isActive = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => unlocked && setTab(t.id)}
              disabled={!unlocked}
              title={unlocked ? undefined : `Débloqué au tour ${FEATURE_UNLOCK_TURN[t.feature]}`}
              className={`relative flex-1 py-2.5 text-xs font-medium transition-colors ${
                isActive
                  ? `text-white border-b-2 ${t.accent} bg-gray-900/50`
                  : unlocked
                    ? 'text-gray-400 hover:text-gray-200'
                    : 'text-gray-600 cursor-not-allowed'
              }`}
            >
              {unlocked ? t.label : `🔒 Tour ${FEATURE_UNLOCK_TURN[t.feature]}`}
              {unlocked && badges[t.id] && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              )}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="p-2 space-y-3">
        {tab === 'actions' && <DecisionPanel />}
        {tab === 'projects' && <ProjectsPanel />}
        {tab === 'diplomacy' && (
          <>
            <DiplomacyPanel />
            {isFeatureUnlocked('alliances', turn, expertMode) ? (
              <AlliancePanel />
            ) : (
              <div className="text-center text-gray-500 text-xs py-3 border border-dashed border-gray-700 rounded-lg">
                🔒 Alliances débloquées au tour {FEATURE_UNLOCK_TURN.alliances}
              </div>
            )}
          </>
        )}
        {tab === 'territories' && <TerritoryPanel />}
      </div>
    </div>
  );
}
