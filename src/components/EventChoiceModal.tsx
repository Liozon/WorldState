import React from 'react';
import { useGameStore } from '../store/gameStore';

export function EventChoiceModal() {
  const activeEvent = useGameStore(s => s.activeEvent);
  const pendingEventChoice = useGameStore(s => s.pendingEventChoice);
  const resolveEventChoice = useGameStore(s => s.resolveEventChoice);
  const playerCountry = useGameStore(s => s.countries[s.playerCountry]);

  if (!pendingEventChoice || !activeEvent?.choices) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-75">
      <div className="bg-gray-900 border border-amber-600 rounded-2xl w-full max-w-lg shadow-2xl">
        {/* Header */}
        <div className="p-5 border-b border-gray-700">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-amber-400 text-xs font-bold uppercase tracking-wider">Événement mondial</span>
          </div>
          <h2 className="text-xl font-black text-white">{activeEvent.title}</h2>
          <p className="text-gray-300 text-sm mt-1">{activeEvent.description}</p>
        </div>

        {/* Choice prompt */}
        <div className="p-5">
          <p className="text-gray-400 text-sm mb-4 font-medium">Comment réagissez-vous ?</p>
          <div className="space-y-3">
            {activeEvent.choices.map((choice) => {
              const disabled = choice.condition ? !choice.condition(playerCountry) : false;
              return (
                <button
                  key={choice.id}
                  onClick={() => !disabled && resolveEventChoice(choice.id)}
                  disabled={disabled}
                  className={`w-full text-left p-4 rounded-xl border transition-all ${
                    disabled
                      ? 'bg-gray-800 border-gray-700 opacity-50 cursor-not-allowed'
                      : 'bg-gray-800 hover:bg-gray-700 border-gray-600 hover:border-amber-500 cursor-pointer'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-2xl shrink-0">{choice.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-white text-sm">{choice.label}</div>
                      <div className="text-gray-400 text-xs mt-0.5">{choice.description}</div>
                      {disabled && choice.conditionLabel && (
                        <div className="text-red-400 text-xs mt-1">🔒 {choice.conditionLabel}</div>
                      )}
                      {/* Effects preview */}
                      <div className="flex flex-wrap gap-1 mt-2">
                        {Object.entries(choice.effects).map(([key, val]) => (
                          <span
                            key={key}
                            className={`text-xs px-1.5 py-0.5 rounded ${
                              (val as number) > 0 ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'
                            }`}
                          >
                            {key}: {(val as number) > 0 ? '+' : ''}{val}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
