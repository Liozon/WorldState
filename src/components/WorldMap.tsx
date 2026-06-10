import React, { useState } from 'react';
import { useGameState } from '../hooks/useGameState';
import { CountryId, CountryState } from '../engine/types';
import { COUNTRY_IDS } from '../engine/countries';

// Approximate SVG coordinates for each country center (x, y out of 1000x500)
const COUNTRY_POSITIONS: Record<CountryId, { x: number; y: number }> = {
  solaris: { x: 175, y: 180 },
  verdania: { x: 280, y: 340 },
  xynara: { x: 490, y: 150 },
  ketara: { x: 460, y: 270 },
  ostaris: { x: 545, y: 185 },
  lumeria: { x: 650, y: 240 },
  nexara: { x: 730, y: 185 },
  auron: { x: 270, y: 420 },
};

function getCircleColor(country: CountryState): string {
  if (country.confidence > 60) return '#22c55e';
  if (country.confidence > 40) return '#f59e0b';
  return '#ef4444';
}

export function WorldMap() {
  const { allCountries, activeEvent, playerCountry } = useGameState();
  const [hoveredCountry, setHoveredCountry] = useState<CountryId | null>(null);

  if (!allCountries) return null;

  const hovered = hoveredCountry ? allCountries[hoveredCountry] : null;

  return (
    <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
      <h3 className="text-white font-bold mb-3 flex items-center gap-2">
        🌍 Carte du Monde
        {activeEvent && (
          <span className="text-xs bg-amber-700 text-amber-200 px-2 py-0.5 rounded animate-pulse">
            Événement actif
          </span>
        )}
      </h3>

      <div className="relative">
        {/* SVG Map */}
        <svg viewBox="0 0 1000 500" className="w-full h-48 bg-gray-900 rounded-lg">
          {/* Simple continent outlines */}
          {/* North America */}
          <polygon points="80,100 250,80 300,150 280,230 200,250 100,220 60,160" fill="#374151" stroke="#4B5563" strokeWidth="1" />
          {/* South America */}
          <polygon points="200,260 320,250 340,320 310,420 240,450 180,400 170,330" fill="#374151" stroke="#4B5563" strokeWidth="1" />
          {/* Europe */}
          <polygon points="420,80 560,75 580,120 570,160 510,170 430,160 400,130" fill="#374151" stroke="#4B5563" strokeWidth="1" />
          {/* Africa */}
          <polygon points="420,180 560,170 590,200 580,330 530,380 470,370 420,300 410,220" fill="#374151" stroke="#4B5563" strokeWidth="1" />
          {/* Asia */}
          <polygon points="580,80 850,70 900,140 870,220 820,260 750,280 680,260 600,200 570,140" fill="#374151" stroke="#4B5563" strokeWidth="1" />
          {/* Australia */}
          <polygon points="760,310 880,300 900,380 830,410 760,380" fill="#374151" stroke="#4B5563" strokeWidth="1" />

          {/* Country circles */}
          {COUNTRY_IDS.map((id) => {
            const country = allCountries[id];
            const pos = COUNTRY_POSITIONS[id];
            const color = getCircleColor(country);
            const isPlayer = id === playerCountry?.id;
            const isHovered = id === hoveredCountry;

            return (
              <g key={id} onMouseEnter={() => setHoveredCountry(id)} onMouseLeave={() => setHoveredCountry(null)}>
                {isPlayer && (
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={activeEvent ? 22 : 18}
                    fill="none"
                    stroke="#60a5fa"
                    strokeWidth="2"
                    className={activeEvent ? 'animate-ping' : ''}
                    opacity={0.6}
                  />
                )}
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={isHovered ? 14 : 10}
                  fill={color}
                  stroke={isPlayer ? '#60a5fa' : '#1f2937'}
                  strokeWidth={isPlayer ? 2 : 1}
                  className="cursor-pointer transition-all duration-200"
                  opacity={0.9}
                />
                <text
                  x={pos.x}
                  y={pos.y + 24}
                  textAnchor="middle"
                  fontSize="11"
                  fill="#d1d5db"
                  className="pointer-events-none select-none"
                >
                  {country.flag}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Hover tooltip */}
        {hovered && (
          <div className="absolute top-2 right-2 bg-gray-700 rounded-lg p-3 text-xs min-w-[160px] border border-gray-600 shadow-xl z-10">
            <div className="flex items-center gap-1 mb-2">
              <span className="text-lg">{hovered.flag}</span>
              <span className="text-white font-bold">{hovered.name}</span>
            </div>
            <div className="space-y-1 text-gray-300">
              <div className="flex justify-between">
                <span>Confiance</span>
                <span className={hovered.confidence > 60 ? 'text-green-400' : hovered.confidence > 40 ? 'text-amber-400' : 'text-red-400'}>
                  {hovered.confidence.toFixed(0)}/100
                </span>
              </div>
              <div className="flex justify-between">
                <span>Inflation</span>
                <span className={hovered.inflation < 5 ? 'text-green-400' : hovered.inflation < 10 ? 'text-amber-400' : 'text-red-400'}>
                  {hovered.inflation.toFixed(1)}%
                </span>
              </div>
              <div className="flex justify-between">
                <span>Croissance</span>
                <span className={hovered.gdpGrowth > 2 ? 'text-green-400' : hovered.gdpGrowth > 0 ? 'text-amber-400' : 'text-red-400'}>
                  {hovered.gdpGrowth.toFixed(1)}%
                </span>
              </div>
              <div className="flex justify-between">
                <span>Note</span>
                <span className="text-blue-300">{hovered.creditRating}</span>
              </div>
              <div className="flex justify-between">
                <span>Dette/PIB</span>
                <span className={hovered.debtRatio < 80 ? 'text-green-400' : hovered.debtRatio < 120 ? 'text-amber-400' : 'text-red-400'}>
                  {hovered.debtRatio.toFixed(0)}%
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
        <div className="flex items-center gap-1"><div className="w-3 h-3 bg-green-500 rounded-full" /> Stable</div>
        <div className="flex items-center gap-1"><div className="w-3 h-3 bg-amber-500 rounded-full" /> Fragile</div>
        <div className="flex items-center gap-1"><div className="w-3 h-3 bg-red-500 rounded-full" /> Critique</div>
        <div className="flex items-center gap-1"><div className="w-3 h-3 bg-blue-400 rounded-full border-2 border-blue-400" /> Votre pays</div>
      </div>
    </div>
  );
}
