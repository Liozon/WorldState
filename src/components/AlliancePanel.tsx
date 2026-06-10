import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { CountryId } from '../engine/types';
import { canJoinAlliance } from '../engine/alliances';

const COUNTRY_NAMES: Record<CountryId, string> = {
  solaris: 'Solara Prime', nexara: 'Xyndor', verdania: 'Veluris', ketara: "Keth'ara",
  xynara: 'Nordex', ostaris: 'Ostaris', lumeria: 'Sindhari', auron: 'Auron',
};
const COUNTRY_FLAGS: Record<CountryId, string> = {
  solaris: '🌟', nexara: '🪐', verdania: '🌿', ketara: '✨',
  xynara: '❄️', ostaris: '🔥', lumeria: '💫', auron: '⚡',
};

export function AlliancePanel() {
  const alliances = useGameStore(s => s.alliances);
  const playerAlliance = useGameStore(s => s.playerAlliance);
  const playerCountry = useGameStore(s => s.playerCountry);
  const countries = useGameStore(s => s.countries);
  const joinAlliance = useGameStore(s => s.joinAlliance);
  const createAlliance = useGameStore(s => s.createAlliance);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<'economic' | 'military' | 'both'>('economic');
  const [targetCountry, setTargetCountry] = useState<CountryId>('xynara');

  const myAlliance = alliances.find(a => a.id === playerAlliance);
  const otherAlliances = alliances.filter(a => !a.members.includes(playerCountry));

  const handleCreate = () => {
    if (!newName.trim()) return;
    createAlliance(newName, newType, targetCountry);
    setShowCreate(false);
    setNewName('');
  };

  return (
    <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
      <div className="p-3 border-b border-gray-700">
        <h3 className="text-sm font-bold text-white">🤝 Alliances</h3>
      </div>
      <div className="p-3 space-y-3">

        {/* My alliance */}
        {myAlliance ? (
          <div className="bg-blue-950 border border-blue-700 rounded-lg p-3">
            <div className="text-blue-300 font-bold text-xs mb-1">{myAlliance.name}</div>
            <div className="text-xs text-blue-400 mb-2 capitalize">{myAlliance.type}</div>
            <div className="flex flex-wrap gap-1 mb-2">
              {myAlliance.members.map(id => (
                <span key={id} className="text-xs bg-blue-900 text-blue-200 px-1.5 py-0.5 rounded">
                  {COUNTRY_FLAGS[id]} {COUNTRY_NAMES[id]}
                </span>
              ))}
            </div>
            <div className="text-xs text-blue-400">
              Bonus : +{myAlliance.bonuses.tradeBonus}/membre · ⚔️+{myAlliance.bonuses.defenseBonus} · 😊+{myAlliance.bonuses.confidenceBonus}
            </div>
          </div>
        ) : (
          <p className="text-gray-500 text-xs">Vous n'appartenez à aucune alliance.</p>
        )}

        {/* Other alliances to join */}
        {otherAlliances.length > 0 && (
          <div>
            <div className="text-xs text-gray-400 uppercase tracking-wider mb-2">Rejoindre une alliance</div>
            {otherAlliances.map(a => {
              const { canJoin, reason } = canJoinAlliance(a, playerCountry, countries);
              return (
                <div key={a.id} className="bg-gray-900 border border-gray-700 rounded-lg p-2.5 mb-1.5">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-white text-xs font-medium">{a.name}</span>
                    <span className="text-xs text-gray-500 capitalize">{a.type}</span>
                  </div>
                  <div className="flex flex-wrap gap-1 mb-2">
                    {a.members.map(id => (
                      <span key={id} className="text-xs text-gray-400">{COUNTRY_FLAGS[id]}</span>
                    ))}
                  </div>
                  <button
                    onClick={() => canJoin && joinAlliance(a.id)}
                    disabled={!canJoin || !!playerAlliance}
                    className={`w-full text-xs py-1.5 rounded font-medium transition-colors ${
                      canJoin && !playerAlliance
                        ? 'bg-blue-700 hover:bg-blue-600 text-white'
                        : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    {!canJoin ? `🔒 ${reason}` : playerAlliance ? "Quittez votre alliance d'abord" : 'Rejoindre'}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Create alliance */}
        {!playerAlliance && (
          <>
            {!showCreate ? (
              <button
                onClick={() => setShowCreate(true)}
                className="w-full text-xs py-2 rounded-lg bg-gray-700 hover:bg-gray-600 text-gray-300 transition-colors"
              >
                + Créer une alliance
              </button>
            ) : (
              <div className="bg-gray-900 rounded-lg p-3 border border-gray-600 space-y-2">
                <input
                  type="text"
                  placeholder="Nom de l'alliance"
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  className="w-full bg-gray-800 text-white text-xs rounded px-2 py-1.5 border border-gray-600"
                />
                <select
                  value={newType}
                  onChange={e => setNewType(e.target.value as 'economic' | 'military' | 'both')}
                  className="w-full bg-gray-800 text-white text-xs rounded px-2 py-1.5 border border-gray-600"
                >
                  <option value="economic">Économique</option>
                  <option value="military">Militaire</option>
                  <option value="both">Les deux</option>
                </select>
                <select
                  value={targetCountry}
                  onChange={e => setTargetCountry(e.target.value as CountryId)}
                  className="w-full bg-gray-800 text-white text-xs rounded px-2 py-1.5 border border-gray-600"
                >
                  {(Object.keys(COUNTRY_NAMES) as CountryId[])
                    .filter(id => id !== playerCountry)
                    .map(id => (
                      <option key={id} value={id}>{COUNTRY_FLAGS[id]} {COUNTRY_NAMES[id]}</option>
                    ))}
                </select>
                <div className="flex gap-2">
                  <button onClick={handleCreate} className="flex-1 bg-blue-600 hover:bg-blue-500 text-white text-xs py-1.5 rounded">Créer</button>
                  <button onClick={() => setShowCreate(false)} className="flex-1 bg-gray-600 text-gray-300 text-xs py-1.5 rounded">Annuler</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
