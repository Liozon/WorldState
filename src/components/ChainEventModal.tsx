import React from 'react';
import { useGameStore } from '../store/gameStore';

export function ChainEventModal() {
  const activeChainEvent = useGameStore(s => s.activeChainEvent);
  const pendingChainEventChoice = useGameStore(s => s.pendingChainEventChoice);
  const resolveChainEventChoice = useGameStore(s => s.resolveChainEventChoice);
  const dismissChainEvent = useGameStore(s => s.dismissChainEvent);

  if (!activeChainEvent) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-60">
      <div className="bg-gray-900 border border-purple-700 rounded-2xl w-full max-w-md shadow-2xl">
        <div className="p-5 border-b border-gray-700">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs bg-purple-900 text-purple-300 px-2 py-0.5 rounded-full font-medium">
              ⛓️ {activeChainEvent.chainBadge}
            </span>
          </div>
          <h2 className="text-xl font-black text-white">{activeChainEvent.title}</h2>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-gray-300 text-sm">{activeChainEvent.description}</p>
          <p className="text-gray-500 text-xs italic">💡 {activeChainEvent.lesson}</p>

          {pendingChainEventChoice && activeChainEvent.choices && activeChainEvent.choices.length > 0 ? (
            <div>
              <h3 className="text-xs text-gray-400 uppercase tracking-wider mb-2">Votre réponse :</h3>
              <div className="space-y-2">
                {activeChainEvent.choices.map(choice => (
                  <button
                    key={choice.id}
                    onClick={() => resolveChainEventChoice(choice.id)}
                    className="w-full bg-gray-800 hover:bg-gray-700 border border-gray-600 hover:border-purple-500 rounded-xl p-3 text-left transition-colors"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xl">{choice.icon}</span>
                      <span className="text-white font-medium text-sm">{choice.label}</span>
                    </div>
                    <p className="text-gray-400 text-xs">{choice.description}</p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <button
              onClick={dismissChainEvent}
              className="w-full bg-purple-700 hover:bg-purple-600 text-white font-bold py-3 rounded-xl transition-colors"
            >
              Continuer →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
