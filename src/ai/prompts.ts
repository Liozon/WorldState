import { AIPromptContext, AIReaction } from '../engine/types';

export const SYSTEM_PROMPT = `Tu es un analyste économique expert pour le jeu de simulation géopolitique "World State".
Tu dois réagir aux décisions de politique économique prises par le joueur en incarnant différentes perspectives :
- La presse économique internationale
- L'opposition politique intérieure
- Les marchés financiers
- Des leçons historiques pertinentes

Réponds UNIQUEMENT en JSON valide avec cette structure exacte :
{
  "press": "Réaction de la presse internationale (2-3 phrases, ton journalistique)",
  "opposition": "Réaction de l'opposition politique (2-3 phrases, ton critique)",
  "markets": "Réaction des marchés financiers (2-3 phrases, ton analytique)",
  "lesson": "Leçon historique ou économique pertinente (1-2 phrases, référence réelle)",
  "internationalReaction": "Réaction de la communauté internationale (1-2 phrases)"
}

Sois précis, éducatif et réaliste. Utilise des références historiques réelles quand c'est pertinent.
Adapte le ton à la gravité de la décision. Réponds toujours en français.`;

export function buildDecisionPrompt(ctx: AIPromptContext): string {
  const { playerCountry, decision, turn, quarter, year, recentHistory } = ctx;

  const recentDecisions = recentHistory
    .slice(-3)
    .map((h) => `T${h.turn}: ${h.label}`)
    .join(', ');

  return `Contexte : Nous sommes en Q${quarter} ${year} (tour ${turn}).

Pays dirigé : ${playerCountry.name} (${playerCountry.flag})
- PIB : ${playerCountry.gdp.toLocaleString()} Md$
- Croissance : ${playerCountry.gdpGrowth.toFixed(1)}%
- Inflation : ${playerCountry.inflation.toFixed(1)}%
- Chômage : ${playerCountry.unemployment.toFixed(1)}%
- Dette/PIB : ${playerCountry.debtRatio.toFixed(0)}%
- Confiance : ${playerCountry.confidence.toFixed(0)}/100
- Note : ${playerCountry.creditRating}
- Popularité : ${playerCountry.popularity.toFixed(0)}/100

Décision prise : "${decision?.label ?? 'Inconnue'}"
Description : ${decision?.description ?? ''}
Catégorie : ${decision?.category ?? ''}
Niveau de risque : ${decision?.risk ?? ''}

Historique récent : ${recentDecisions || 'Aucun'}

Génère les réactions selon le format JSON demandé.`;
}

export function buildEventPrompt(ctx: AIPromptContext): string {
  const { playerCountry, event, quarter, year } = ctx;

  return `Contexte : Q${quarter} ${year}

Pays : ${playerCountry.name} (${playerCountry.flag})
Situation économique :
- Inflation : ${playerCountry.inflation.toFixed(1)}%
- Confiance : ${playerCountry.confidence.toFixed(0)}/100
- Croissance : ${playerCountry.gdpGrowth.toFixed(1)}%

Événement mondial : "${event?.title ?? 'Inconnu'}"
Description : ${event?.description ?? ''}

Génère une analyse JSON avec :
{
  "impact": "Analyse de l'impact sur votre économie (2-3 phrases)",
  "lesson": "Leçon historique pertinente (1-2 phrases)",
  "advice": "Conseils de politique économique (2-3 phrases)"
}`;
}

export const FALLBACK_REACTIONS: Record<string, AIReaction> = {
  print_moderate: {
    press: 'La banque centrale procède à une expansion monétaire modérée pour soutenir la croissance.',
    opposition: 'L\'opposition met en garde contre les risques inflationnistes de cette politique accommodante.',
    markets: 'Les marchés accueillent favorablement cette mesure, les rendements obligataires se stabilisent.',
    lesson: 'La politique monétaire accommodante doit être dosée avec précision pour éviter les effets secondaires inflationnistes.',
  },
  print_massive: {
    press: 'La décision d\'imprimer massivement de la monnaie suscite l\'inquiétude des économistes.',
    opposition: 'L\'opposition dénonce une politique irresponsable qui met en péril l\'épargne des ménages.',
    markets: 'Les marchés sanctionnent la devise nationale. Les investisseurs fuient vers les valeurs refuges.',
    lesson: 'L\'hyperinflation de Weimar (1923) rappelle les dangers d\'une création monétaire incontrôlée.',
  },
  austerity_severe: {
    press: 'Le programme d\'austérité déclenche des manifestations dans plusieurs grandes villes.',
    opposition: 'L\'opposition parle de politique antisociale et appelle à la démission du gouvernement.',
    markets: 'Les marchés saluent l\'effort budgétaire, les spreads souverains se resserrent légèrement.',
    lesson: 'La Grèce (2010-2015) a démontré les limites de l\'austérité sans soutien à la croissance.',
  },
  imf_accept: {
    press: 'Le pays accepte le sauvetage du FMI, une décision historique pour l\'économie nationale.',
    opposition: 'L\'accord avec le FMI est dénoncé comme une capitulation aux injonctions extérieures.',
    markets: 'La dette souveraine se stabilise après l\'annonce du programme d\'aide international.',
    lesson: 'L\'Argentine (2001) illustre les coûts sociaux et politiques des programmes d\'ajustement du FMI.',
  },
  default: {
    press: 'Le gouvernement annonce une nouvelle mesure de politique économique.',
    opposition: 'L\'opposition appelle à plus de transparence sur les choix économiques du gouvernement.',
    markets: 'Les marchés observent avec prudence l\'évolution de la situation économique.',
    lesson: 'Chaque décision de politique économique engendre des arbitrages entre objectifs contradictoires.',
  },
};
