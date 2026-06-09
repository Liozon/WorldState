import React, { useState } from 'react';

interface Term {
  term: string;
  category: 'economic' | 'political' | 'rating' | 'gameplay';
  definition: string;
  example?: string;
}

const TERMS: Term[] = [
  // Economic
  {
    term: 'PIB (Produit Intérieur Brut)',
    category: 'economic',
    definition: 'Valeur totale de tous les biens et services produits par un pays en un an. C\'est la mesure principale de la richesse d\'une économie.',
    example: 'Solara Prime : 28 000 Md$ — c\'est la plus grande économie du jeu.',
  },
  {
    term: 'Croissance du PIB',
    category: 'economic',
    definition: 'Variation du PIB en pourcentage par rapport à la période précédente. Positive = l\'économie croît, négative = récession.',
    example: 'Une croissance de -2% pendant 2 trimestres consécutifs = récession officielle.',
  },
  {
    term: 'Inflation',
    category: 'economic',
    definition: 'Hausse générale des prix. Quand l\'inflation est élevée, le pouvoir d\'achat baisse — un café qui coûtait 1 crédit en coûte bientôt 2.',
    example: 'Auron à 211% d\'inflation : les prix doublent en moins de 6 mois.',
  },
  {
    term: 'Chômage',
    category: 'economic',
    definition: 'Pourcentage de la population active qui cherche un emploi sans en trouver. Un chômage trop élevé réduit la consommation et la confiance.',
    example: 'En dessous de 5% = plein emploi. Au-dessus de 15% = crise sociale grave.',
  },
  {
    term: 'Dette / PIB',
    category: 'economic',
    definition: 'Ratio entre la dette totale de l\'État et son PIB. Plus il est élevé, plus le pays est fragile financièrement et dépendant des marchés.',
    example: 'Au-dessus de 150% : les marchés s\'inquiètent. Au-dessus de 200% : spiral de la dette.',
  },
  {
    term: 'Réserves de change',
    category: 'economic',
    definition: 'Stock de devises étrangères et d\'or détenu par la banque centrale. Sert de "coussin" en cas de crise pour stabiliser la monnaie.',
    example: 'Keth\'ara a seulement 5,8 Md$ de réserves — très vulnérable aux chocs externes.',
  },
  {
    term: 'Taux directeur',
    category: 'economic',
    definition: 'Taux d\'intérêt fixé par la banque centrale. En le montant, on freine l\'économie et l\'inflation. En le baissant, on stimule la croissance.',
    example: 'Ostaris à 50% : taux extrêmement élevé pour combattre une hyperinflation.',
  },
  {
    term: 'Balance commerciale',
    category: 'economic',
    definition: 'Différence entre les exportations et les importations. Positive = excédent (on vend plus qu\'on achète). Négative = déficit.',
    example: 'Xyndor a un excédent de 2,5 Md$ : elle exporte plus qu\'elle n\'importe.',
  },
  {
    term: 'Masse monétaire',
    category: 'economic',
    definition: 'Quantité totale de monnaie en circulation dans l\'économie. L\'augmenter peut stimuler la croissance mais risque de créer de l\'inflation.',
    example: 'Imprimer massivement +20% de masse monétaire peut déclencher une spirale inflationniste.',
  },
  {
    term: 'Courbe de Phillips',
    category: 'economic',
    definition: 'Relation inverse entre inflation et chômage : quand l\'un monte, l\'autre tend à baisser (à court terme). C\'est une loi fondamentale du moteur du jeu.',
    example: 'Baisser les taux réduit le chômage mais fait monter l\'inflation.',
  },
  {
    term: 'Effet boule de neige',
    category: 'economic',
    definition: 'Phénomène où la dette grossit d\'elle-même si le taux d\'intérêt dépasse la croissance économique — les intérêts s\'accumulent plus vite que les revenus.',
    example: 'Si taux = 10% et croissance = 2%, la dette augmente de 8% du PIB par an sans rien faire.',
  },
  {
    term: 'Récession',
    category: 'economic',
    definition: 'Période de croissance négative pendant au moins 2 trimestres consécutifs. Déclenche des effets en chaîne : chômage, baisse de confiance, déficits.',
  },
  {
    term: 'Hyperinflation',
    category: 'economic',
    definition: 'Inflation extrême dépassant 50% par an (parfois par mois). Détruit la valeur de la monnaie et l\'économie entière. Condition de game over dans le jeu.',
    example: 'Auron est au bord : 211% d\'inflation annuelle.',
  },
  {
    term: 'Défaut souverain',
    category: 'economic',
    definition: 'Quand un État ne peut plus rembourser sa dette. Entraîne une perte totale de crédibilité, une fuite des capitaux et souvent une crise économique majeure.',
    example: 'Note "D" = défaut. Condition de game over.',
  },
  // Political
  {
    term: 'Confiance',
    category: 'political',
    definition: 'Niveau de confiance général des investisseurs, institutions et citoyens envers l\'économie. Chute rapidement en cas de mauvaises décisions ou d\'événements négatifs.',
    example: 'En dessous de 10 : effondrement de la confiance → game over.',
  },
  {
    term: 'Popularité',
    category: 'political',
    definition: 'Soutien de la population au gouvernement. Distincte de la confiance économique : on peut avoir une bonne économie mais être impopulaire (et vice-versa).',
    example: 'En dessous de 5 pendant 3 tours : révolution → game over.',
  },
  {
    term: 'Relations diplomatiques',
    category: 'political',
    definition: 'Score de -100 à +100 entre deux pays. Influence les accords commerciaux possibles et les effets de propagation lors d\'événements.',
    example: 'Solara Prime / Xyndor à -20 : tensions qui bloquent certains accords.',
  },
  {
    term: 'FMI (Fonds Monétaire International)',
    category: 'political',
    definition: 'Institution internationale qui prête aux pays en difficulté financière, en échange de réformes strictes (austérité, privatisations). Aide à court terme, douloureux à long terme.',
    example: 'Accepter un prêt FMI réduit la dette mais impose 3 tours d\'austérité forcée.',
  },
  {
    term: 'Fuite des capitaux',
    category: 'political',
    definition: 'Quand les investisseurs et les citoyens riches retirent leur argent du pays, souvent vers des pays plus stables. Aggrave rapidement une crise.',
    example: 'Se déclenche automatiquement si confiance < 25 pour un pays émergent ou petit état.',
  },
  // Ratings
  {
    term: 'Note souveraine (Credit Rating)',
    category: 'rating',
    definition: 'Évaluation de la capacité d\'un État à rembourser ses dettes, attribuée par des agences (Moody\'s, S&P). Va de AAA (excellente) à D (défaut).',
  },
  {
    term: 'Investment Grade',
    category: 'rating',
    definition: 'Notes de BBB- à AAA. Les fonds institutionnels peuvent investir dans ces pays. En dessous, on parle de "junk" (obligations pourries).',
    example: 'Passer sous BBB- déclenche automatiquement un événement de dégradation.',
  },
  {
    term: 'Prime de risque',
    category: 'rating',
    definition: 'Supplément de taux d\'intérêt qu\'un pays mal noté doit payer pour emprunter. Plus la note est basse, plus les taux montent automatiquement.',
    example: 'Un pays noté CCC paye 3-4% de plus qu\'un pays AAA pour le même emprunt.',
  },
  // Gameplay
  {
    term: 'Effets différés',
    category: 'gameplay',
    definition: 'Certaines décisions ont des conséquences qui n\'apparaissent que 1 à 4 trimestres plus tard. Important d\'anticiper avant qu\'il ne soit trop tard.',
    example: 'Imprimer de la monnaie : croissance immédiate, mais inflation +3,5% deux trimestres après.',
  },
  {
    term: 'Effets conditionnels',
    category: 'gameplay',
    definition: 'Certaines décisions ont des effets amplifiés ou supplémentaires selon l\'état actuel de votre économie.',
    example: 'Baisser les taux quand l\'inflation dépasse 6% déclenche une perte de confiance supplémentaire.',
  },
  {
    term: 'Propagation inter-étatique',
    category: 'gameplay',
    definition: 'Les événements mondiaux affectent tous les pays, mais pas de la même façon. Les grandes puissances impactent fortement les petits États, rarement l\'inverse.',
    example: 'Un choc à Solara Prime affecte Keth\'ara à 65%, mais un choc à Keth\'ara n\'affecte Solara Prime qu\'à 1%.',
  },
  {
    term: 'Tier (niveau de puissance)',
    category: 'gameplay',
    definition: 'Classement du pays : Hyperpuissance > Puissance > Émergent > Petit État. Influence la résistance aux chocs, le taux de chômage naturel et la propagation.',
  },
  {
    term: 'Tour / Trimestre',
    category: 'gameplay',
    definition: 'L\'unité de temps du jeu. Chaque tour = 1 trimestre (3 mois). Vous prenez une décision, puis le monde avance : effets différés, événements aléatoires, fin de trimestre.',
  },
];

const CATEGORY_LABELS: Record<Term['category'], string> = {
  economic: '📈 Économie',
  political: '🏛️ Politique',
  rating: '⭐ Notation',
  gameplay: '🎮 Gameplay',
};

const CATEGORY_COLORS: Record<Term['category'], string> = {
  economic: 'text-blue-400 bg-blue-900',
  political: 'text-purple-400 bg-purple-900',
  rating: 'text-amber-400 bg-amber-900',
  gameplay: 'text-green-400 bg-green-900',
};

interface GlossaryProps {
  onClose: () => void;
}

export function Glossary({ onClose }: GlossaryProps) {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<Term['category'] | 'all'>('all');
  const [expanded, setExpanded] = useState<string | null>(null);

  const filtered = TERMS.filter(t => {
    const matchesSearch = t.term.toLowerCase().includes(search.toLowerCase())
      || t.definition.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = activeCategory === 'all' || t.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-70">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-700">
          <div>
            <h2 className="text-xl font-black text-white">📖 Lexique</h2>
            <p className="text-gray-400 text-xs mt-0.5">{TERMS.length} termes • Économie, politique & gameplay</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors text-2xl leading-none"
          >
            ×
          </button>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-gray-700 space-y-3">
          <input
            type="text"
            placeholder="Rechercher un terme..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 text-sm border border-gray-600 focus:outline-none focus:border-blue-500"
            autoFocus
          />
          {/* Category filters */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveCategory('all')}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${activeCategory === 'all' ? 'bg-white text-gray-900' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
            >
              Tous
            </button>
            {(Object.keys(CATEGORY_LABELS) as Term['category'][]).map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${activeCategory === cat ? 'bg-white text-gray-900' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>
        </div>

        {/* Terms list */}
        <div className="overflow-y-auto flex-1 p-4 space-y-2">
          {filtered.length === 0 && (
            <div className="text-center text-gray-500 py-8">Aucun terme trouvé.</div>
          )}
          {filtered.map(t => (
            <div
              key={t.term}
              className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden"
            >
              <button
                className="w-full text-left px-4 py-3 flex items-center justify-between gap-3 hover:bg-gray-750 transition-colors"
                onClick={() => setExpanded(expanded === t.term ? null : t.term)}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${CATEGORY_COLORS[t.category]}`}>
                    {CATEGORY_LABELS[t.category].split(' ')[0]}
                  </span>
                  <span className="text-white font-medium text-sm truncate">{t.term}</span>
                </div>
                <span className="text-gray-500 shrink-0">{expanded === t.term ? '▲' : '▼'}</span>
              </button>

              {expanded === t.term && (
                <div className="px-4 pb-4 space-y-2 border-t border-gray-700 pt-3">
                  <p className="text-gray-300 text-sm leading-relaxed">{t.definition}</p>
                  {t.example && (
                    <div className="bg-gray-900 rounded-lg px-3 py-2 text-xs text-amber-300 border border-gray-700">
                      💡 <span className="font-medium">Exemple :</span> {t.example}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
