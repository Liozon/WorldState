import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { CountryId } from '../engine/types';
import {
  DiplomaticAction,
  DiplomaticStatus,
  DIPLOMATIC_ACTION_COSTS,
  DIPLOMATIC_ACTION_LABELS,
  DIPLOMATIC_STATUS_LABELS,
  DIPLOMATIC_STATUS_COLORS,
} from '../engine/diplomacy';

const COUNTRY_NAMES: Record<CountryId, string> = {
  solaris: 'Solara Prime', nexara: 'Xyndor', verdania: 'Veluris', ketara: "Keth'ara",
  xynara: 'Nordex', ostaris: 'Ostaris', lumeria: 'Sindhari', auron: 'Auron',
};
const COUNTRY_FLAGS: Record<CountryId, string> = {
  solaris: '🌟', nexara: '🪐', verdania: '🌿', ketara: '✨',
  xynara: '❄️', ostaris: '🔥', lumeria: '💫', auron: '⚡',
};

const ACTION_ICONS: Record<DiplomaticAction, string> = {
  sanction: '🚫',
  trade_deal: '🤝',
  embargo: '⛔',
  peace_offer: '☮️',
  spy_mission: '🕵️',
};

export function DiplomacyPanel() {
  const playerCountry = useGameStore(s => s.playerCountry);
  const diplomaticCapital = useGameStore(s => s.diplomaticCapital ?? 3);
  const diplomaticRelations = useGameStore(s => s.diplomaticRelations ?? []);
  const spyIntel = useGameStore(s => s.spyIntel ?? []);
  const applyDiplomaticAction = useGameStore(s => s.applyDiplomaticAction);
  const [selectedCountry, setSelectedCountry] = useState<CountryId | null>(null);

  const allCountries: CountryId[] = ['solaris', 'nexara', 'verdania', 'ketara', 'xynara', 'ostaris', 'lumeria', 'auron'];
  const otherCountries = allCountries.filter(id => id !== playerCountry);

  const getRelation = (countryId: CountryId) =>
    diplomaticRelations.find(r => r.countryId === countryId);

  const hasSpyIntel = (countryId: CountryId) =>
    spyIntel.some(s => s.countryId === countryId);

  const handleAction = (action: DiplomaticAction) => {
    if (!selectedCountry) return;
    applyDiplomaticAction(selectedCountry, action);
  };

  const capitalBars = Array.from({ length: 5 }, (_, i) => i < diplomaticCapital);

  return (
    <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
      <div className="p-3 border-b border-gray-700 flex items-center justify-between">
        <h3 className="text-sm font-bold text-white">🎖️ Diplomatie</h3>
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-gray-400">Capital :</span>
          <div className="flex gap-0.5">
            {capitalBars.map((filled, i) => (
              <div
                key={i}
                className={`w-3 h-3 rounded-sm ${filled ? 'bg-yellow-400' : 'bg-gray-600'}`}
              />
            ))}
          </div>
          <span className="text-xs text-yellow-400 font-bold">{diplomaticCapital}/5</span>
        </div>
      </div>

      <div className="p-3 space-y-2">
        {/* Country list */}
        <div className="space-y-1.5">
          {otherCountries.map(countryId => {
            const rel = getRelation(countryId);
            const status: DiplomaticStatus = rel?.status ?? 'neutral';
            const isSelected = selectedCountry === countryId;
            const hasSpy = hasSpyIntel(countryId);

            return (
              <div key={countryId}>
                <button
                  onClick={() => setSelectedCountry(isSelected ? null : countryId)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                    isSelected ? 'bg-blue-900 border border-blue-600' : 'bg-gray-900 border border-gray-700 hover:border-gray-500'
                  }`}
                >
                  <span className="flex items-center gap-1.5 text-white">
                    <span>{COUNTRY_FLAGS[countryId]}</span>
                    <span>{COUNTRY_NAMES[countryId]}</span>
                    {hasSpy && <span title="Renseignement actif">🔍</span>}
                  </span>
                  <span className={`text-xs ${DIPLOMATIC_STATUS_COLORS[status]}`}>
                    {DIPLOMATIC_STATUS_LABELS[status]}
                  </span>
                </button>

                {isSelected && (
                  <div className="mt-1 bg-gray-900 rounded-lg p-2 border border-gray-700">
                    <div className="text-xs text-gray-400 mb-2">Actions diplomatiques :</div>
                    <div className="grid grid-cols-2 gap-1">
                      {(Object.keys(DIPLOMATIC_ACTION_COSTS) as DiplomaticAction[]).map(action => {
                        const cost = DIPLOMATIC_ACTION_COSTS[action];
                        const canAfford = diplomaticCapital >= cost;
                        return (
                          <button
                            key={action}
                            onClick={() => canAfford && handleAction(action)}
                            disabled={!canAfford}
                            className={`flex items-center gap-1 px-2 py-1.5 rounded text-xs transition-colors ${
                              canAfford
                                ? 'bg-gray-700 hover:bg-gray-600 text-white'
                                : 'bg-gray-800 text-gray-600 cursor-not-allowed'
                            }`}
                            title={DIPLOMATIC_ACTION_LABELS[action]}
                          >
                            <span>{ACTION_ICONS[action]}</span>
                            <span className="truncate">{DIPLOMATIC_ACTION_LABELS[action]}</span>
                            <span className="ml-auto text-yellow-400 shrink-0">-{cost}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
