import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { COUNTRY_OBJECTIVES } from '../engine/objectives';

export function ObjectivesPanel() {
  const playerCountry = useGameStore(s => s.playerCountry);
  const completedObjectives = useGameStore(s => s.completedObjectives);
  const victoryAchieved = useGameStore(s => s.victoryAchieved);
  const score = useGameStore(s => s.score);
  const turn = useGameStore(s => s.turn);
  const [collapsed, setCollapsed] = useState(false);

  const objectives = COUNTRY_OBJECTIVES[playerCountry];
  if (!objectives) return null;

  const all = [objectives.main, objectives.secondary, objectives.bonus];
  const completedCount = all.filter(o => completedObjectives.includes(o.id)).length;

  return (
    <div className={`bg-gray-800 rounded-xl border ${victoryAchieved ? 'border-yellow-500' : 'border-gray-700'} overflow-hidden`}>
      <div className="h-1 bg-yellow-500" />
      {/* Header */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="w-full flex items-center justify-between p-3 hover:bg-gray-750 transition-colors"
      >
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-white">🎯 Objectifs</span>
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
            completedCount === 3 ? 'bg-yellow-800 text-yellow-300' :
            completedCount > 0 ? 'bg-blue-800 text-blue-300' :
            'bg-gray-700 text-gray-400'
          }`}>
            {completedCount}/3
          </span>
          {victoryAchieved && <span className="text-yellow-400 text-xs font-bold animate-pulse">VICTOIRE !</span>}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-amber-400 text-xs font-bold">{score} pts</span>
          <span className="text-gray-500 text-xs">{collapsed ? '▼' : '▲'}</span>
        </div>
      </button>

      {!collapsed && (
        <div className="px-3 pb-3 space-y-2 border-t border-gray-700 pt-2">
          {/* Lore */}
          <p className="text-gray-400 text-xs italic">{objectives.lore}</p>

          {/* Objectives */}
          {all.map((obj) => {
            const done = completedObjectives.includes(obj.id);
            return (
              <div
                key={obj.id}
                className={`flex items-start gap-2 p-2 rounded-lg ${
                  done ? 'bg-green-900 bg-opacity-40 border border-green-700' : 'bg-gray-900 border border-gray-700'
                }`}
              >
                <span className="text-lg shrink-0">{done ? '✅' : obj.icon}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className={`text-xs font-semibold ${done ? 'text-green-400 line-through' : 'text-white'}`}>
                      {obj.label}
                    </span>
                    <span className={`text-xs shrink-0 ${done ? 'text-green-400' : 'text-amber-400'}`}>
                      +{obj.points} pts
                    </span>
                  </div>
                  <p className={`text-xs mt-0.5 ${done ? 'text-green-600' : 'text-gray-400'}`}>
                    {obj.description}
                  </p>
                </div>
              </div>
            );
          })}

          {/* Score breakdown */}
          <div className="text-xs text-gray-500 pt-1 border-t border-gray-700">
            Survie: +{turn * 5} pts • Tour {turn}
          </div>
        </div>
      )}
    </div>
  );
}
