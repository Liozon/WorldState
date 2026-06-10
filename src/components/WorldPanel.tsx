import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { CountryId } from '../engine/types';
import { MarketsContent } from './GlobalMarketsPanel';
import { AIReactions } from './AIReactions';

const COUNTRY_NAMES: Record<CountryId, string> = {
  solaris: 'Solara Prime', nexara: 'Nexara', verdania: 'Verdania', ketara: "Ket'ara",
  xynara: 'Xynara', ostaris: 'Ostaris', lumeria: 'Lumeria', auron: 'Auron',
};
const COUNTRY_FLAGS: Record<CountryId, string> = {
  solaris: '🌟', nexara: '🪐', verdania: '🌿', ketara: '✨',
  xynara: '❄️', ostaris: '🔥', lumeria: '💫', auron: '⚡',
};

type Tab = 'news' | 'world' | 'propagation' | 'markets' | 'reactions';

export function WorldPanel() {
  const [tab, setTab] = useState<Tab>('news');
  const playerCountry = useGameStore(s => s.playerCountry);
  const countries = useGameStore(s => s.countries);
  const worldNews = useGameStore(s => s.worldNews);
  const propagationReport = useGameStore(s => s.propagationReport);
  const snapshot = useGameStore(s => s.snapshot);

  const others = (Object.keys(countries) as CountryId[]).filter(id => id !== playerCountry);

  const NEWS_COLORS = {
    warning: 'text-red-300 border-red-800 bg-red-950',
    good: 'text-green-300 border-green-800 bg-green-950',
    info: 'text-blue-300 border-blue-800 bg-blue-950',
    propagation: 'text-amber-300 border-amber-800 bg-amber-950',
  };

  return (
    <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
      {/* Tabs */}
      <div className="flex border-b border-gray-700">
        {([['news', '📰 Actu'], ['world', '🌍 Monde'], ['propagation', '📡 Impacts'], ['markets', '📈 Marchés'], ['reactions', '💬 Réactions']] as [Tab, string][]).map(([t, label]) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2.5 text-xs font-medium transition-colors ${
              tab === t
                ? 'text-white border-b-2 border-blue-400 bg-gray-750'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="p-3">
        {/* NEWS TAB */}
        {tab === 'news' && (
          <div className="space-y-2">
            {worldNews.length === 0 ? (
              <p className="text-gray-500 text-xs text-center py-4">Passez votre premier trimestre pour voir les actualités mondiales.</p>
            ) : (
              worldNews.map(item => (
                <div key={item.id} className={`text-xs p-2.5 rounded-lg border ${NEWS_COLORS[item.type]}`}>
                  {item.text}
                </div>
              ))
            )}
          </div>
        )}

        {/* WORLD TAB */}
        {tab === 'world' && (
          <div className="space-y-1.5">
            {others.map(id => {
              const c = countries[id];
              const prev = snapshot?.[id] as any;
              const inflTrend = prev ? c.inflation - prev.inflation : 0;
              const growTrend = prev ? c.gdpGrowth - prev.gdpGrowth : 0;
              const confTrend = prev ? c.confidence - prev.confidence : 0;

              const isCrisis = c.confidence < 25 || c.inflation > 30 || c.debtRatio > 160;

              return (
                <div key={id} className={`rounded-lg p-2.5 border ${isCrisis ? 'bg-red-950 border-red-800' : 'bg-gray-900 border-gray-700'}`}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-white text-xs font-semibold flex items-center gap-1">
                      {COUNTRY_FLAGS[id]} {COUNTRY_NAMES[id]}
                    </span>
                    <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${
                      c.creditRating === 'AAA' || c.creditRating === 'AA+' ? 'bg-green-900 text-green-300' :
                      ['B+','B','B-','CCC','CC','C','D'].includes(c.creditRating) ? 'bg-red-900 text-red-300' :
                      'bg-amber-900 text-amber-300'
                    }`}>{c.creditRating}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1 text-xs">
                    <div className="text-center">
                      <div className="text-gray-500">Croissance</div>
                      <div className={`font-medium flex items-center justify-center gap-0.5 ${c.gdpGrowth < 0 ? 'text-red-400' : c.gdpGrowth > 4 ? 'text-green-400' : 'text-amber-400'}`}>
                        {c.gdpGrowth.toFixed(1)}%
                        {Math.abs(growTrend) > 0.1 && <span className={growTrend > 0 ? 'text-green-400' : 'text-red-400'}>{growTrend > 0 ? '↑' : '↓'}</span>}
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-gray-500">Inflation</div>
                      <div className={`font-medium flex items-center justify-center gap-0.5 ${c.inflation > 15 ? 'text-red-400' : c.inflation > 6 ? 'text-amber-400' : 'text-green-400'}`}>
                        {c.inflation.toFixed(1)}%
                        {Math.abs(inflTrend) > 0.1 && <span className={inflTrend < 0 ? 'text-green-400' : 'text-red-400'}>{inflTrend > 0 ? '↑' : '↓'}</span>}
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-gray-500">Confiance</div>
                      <div className={`font-medium flex items-center justify-center gap-0.5 ${c.confidence < 30 ? 'text-red-400' : c.confidence < 50 ? 'text-amber-400' : 'text-green-400'}`}>
                        {c.confidence.toFixed(0)}
                        {Math.abs(confTrend) > 0.5 && <span className={confTrend > 0 ? 'text-green-400' : 'text-red-400'}>{confTrend > 0 ? '↑' : '↓'}</span>}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* PROPAGATION TAB */}
        {tab === 'propagation' && (
          <div className="space-y-2">
            {propagationReport.length === 0 ? (
              <p className="text-gray-500 text-xs text-center py-4">Passez votre premier trimestre pour voir les effets de propagation.</p>
            ) : (
              <>
                <p className="text-gray-400 text-xs mb-2">Effets reçus ce trimestre depuis le reste du monde :</p>
                {propagationReport.map((effect, i) => (
                  <div key={i} className={`flex items-center justify-between p-2.5 rounded-lg border text-xs ${
                    effect.delta > 0
                      ? (effect.indicator === 'Inflation' ? 'bg-red-950 border-red-800 text-red-300' : 'bg-green-950 border-green-800 text-green-300')
                      : (effect.indicator === 'Inflation' ? 'bg-green-950 border-green-800 text-green-300' : 'bg-red-950 border-red-800 text-red-300')
                  }`}>
                    <span>{effect.label}</span>
                    <span className="font-bold shrink-0 ml-2">
                      {effect.indicator} {effect.delta > 0 ? '+' : ''}{effect.delta.toFixed(2)}
                    </span>
                  </div>
                ))}
              </>
            )}
          </div>
        )}

        {/* MARKETS TAB */}
        {tab === 'markets' && <MarketsContent />}

        {/* REACTIONS TAB */}
        {tab === 'reactions' && <AIReactions />}
      </div>
    </div>
  );
}
