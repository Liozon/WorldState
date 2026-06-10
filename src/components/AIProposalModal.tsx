import React from 'react';
import { useGameStore } from '../store/gameStore';

const PROPOSAL_TITLES: Record<string, string> = {
  trade_deal: '🤝 Proposition d\'accord commercial',
  joint_project: '🔬 Proposition de projet conjoint',
};

const PROPOSAL_DESCRIPTIONS: Record<string, string> = {
  trade_deal: 'Ce pays vous propose un accord commercial mutuel : +0,3% de croissance PIB pour les deux pays pendant 4 tours.',
  joint_project: 'Ce pays propose de s\'associer à votre projet en cours, réduisant sa durée d\'1 tour.',
};

export function AIProposalModal() {
  const pendingAIProposal = useGameStore(s => s.pendingAIProposal);
  const resolveAIProposal = useGameStore(s => s.resolveAIProposal);
  const countries = useGameStore(s => s.countries);

  if (!pendingAIProposal) return null;

  const country = countries[pendingAIProposal.countryId];
  if (!country) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="bg-gray-900 border-2 border-blue-600 rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
        {/* Title */}
        <div className="text-center mb-6">
          <div className="text-5xl mb-2">{country.flag}</div>
          <h2 className="text-xl font-black text-white">{country.name}</h2>
          <p className="text-blue-400 font-semibold mt-1">{PROPOSAL_TITLES[pendingAIProposal.type]}</p>
        </div>

        <p className="text-gray-300 text-sm text-center mb-8">
          {PROPOSAL_DESCRIPTIONS[pendingAIProposal.type]}
        </p>

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            onClick={() => resolveAIProposal(true)}
            className="flex-1 py-3 rounded-xl font-bold text-white bg-green-600 hover:bg-green-500 transition-colors"
          >
            ✅ Accepter
          </button>
          <button
            onClick={() => resolveAIProposal(false)}
            className="flex-1 py-3 rounded-xl font-bold text-white bg-gray-700 hover:bg-gray-600 transition-colors"
          >
            ❌ Refuser
          </button>
        </div>
      </div>
    </div>
  );
}
