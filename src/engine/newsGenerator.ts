import { CountryId, CountryState, WorldNewsItem } from './types';

const COUNTRY_NAMES: Record<CountryId, string> = {
  solaris: 'Solara Prime',
  nexara: 'Nexara',
  verdania: 'Verdania',
  ketara: "Ket'ara",
  xynara: 'Xynara',
  ostaris: 'Ostaris',
  lumeria: 'Lumeria',
  auron: 'Auron',
};

const COUNTRY_FLAGS: Record<CountryId, string> = {
  solaris: '🌟',
  nexara: '🪐',
  verdania: '🌿',
  ketara: '✨',
  xynara: '❄️',
  ostaris: '🔥',
  lumeria: '💫',
  auron: '⚡',
};

export function generateWorldNews(
  countries: Record<CountryId, CountryState>,
  playerCountry: CountryId,
  turn: number,
  prevCountries?: Record<CountryId, CountryState>
): WorldNewsItem[] {
  const news: WorldNewsItem[] = [];
  const otherId = (Object.keys(countries) as CountryId[]).filter(id => id !== playerCountry);

  for (const id of otherId) {
    const c = countries[id];
    const prev = prevCountries?.[id];
    const name = COUNTRY_NAMES[id];
    const flag = COUNTRY_FLAGS[id];

    // Crisis alerts
    if (c.inflation > 50) {
      news.push({
        id: `${id}_hyperinflation_${turn}`,
        turn,
        text: `${flag} ${name} est en hyperinflation (${c.inflation.toFixed(0)}%). Risque de contagion mondiale.`,
        type: 'warning',
        sourceCountry: id,
      });
    } else if (prev && c.inflation > prev.inflation + 5) {
      news.push({
        id: `${id}_inflation_spike_${turn}`,
        turn,
        text: `${flag} ${name} : inflation en forte hausse (+${(c.inflation - prev.inflation).toFixed(1)}%). Pression sur les importations.`,
        type: 'warning',
        sourceCountry: id,
      });
    }

    if (c.gdpGrowth < -2) {
      news.push({
        id: `${id}_recession_${turn}`,
        turn,
        text: `${flag} ${name} en récession sévère (${c.gdpGrowth.toFixed(1)}%). Demande mondiale en baisse.`,
        type: 'warning',
        sourceCountry: id,
      });
    } else if (prev && c.gdpGrowth < 0 && prev.gdpGrowth >= 0) {
      news.push({
        id: `${id}_recession_start_${turn}`,
        turn,
        text: `${flag} ${name} bascule en récession (${c.gdpGrowth.toFixed(1)}%). Signal d'alerte pour la région.`,
        type: 'warning',
        sourceCountry: id,
      });
    }

    if (c.confidence < 20) {
      news.push({
        id: `${id}_confidence_low_${turn}`,
        turn,
        text: `${flag} ${name} : crise de confiance (${c.confidence.toFixed(0)}/100). Risque d'instabilité politique.`,
        type: 'warning',
        sourceCountry: id,
      });
    }

    if (c.debtRatio > 180) {
      news.push({
        id: `${id}_debt_crisis_${turn}`,
        turn,
        text: `${flag} ${name} : dette abyssale (${c.debtRatio.toFixed(0)}% PIB). Les marchés s'inquiètent d'un défaut.`,
        type: 'warning',
        sourceCountry: id,
      });
    }

    // Positive news
    if (prev && c.gdpGrowth > 6 && c.gdpGrowth > prev.gdpGrowth + 1) {
      news.push({
        id: `${id}_boom_${turn}`,
        turn,
        text: `${flag} ${name} en forte croissance (${c.gdpGrowth.toFixed(1)}%). Opportunités commerciales à saisir.`,
        type: 'good',
        sourceCountry: id,
      });
    }

    if (prev && c.inflation < 3 && prev.inflation > 5) {
      news.push({
        id: `${id}_inflation_tamed_${turn}`,
        turn,
        text: `${flag} ${name} réussit à maîtriser son inflation (${c.inflation.toFixed(1)}%). Stabilisation régionale.`,
        type: 'good',
        sourceCountry: id,
      });
    }
  }

  // Propagation news: explain what hit the player this turn
  const player = countries[playerCountry];
  const prevPlayer = prevCountries?.[playerCountry];
  if (prevPlayer) {
    const inflationDiff = player.inflation - prevPlayer.inflation;
    const confidenceDiff = player.confidence - prevPlayer.confidence;
    const growthDiff = player.gdpGrowth - prevPlayer.gdpGrowth;

    // Find the biggest source of shock from other countries
    for (const id of otherId) {
      const c = countries[id];
      const prev = prevCountries?.[id];
      if (!prev) continue;

      // If a major country had a big negative move and player was impacted
      const countryGrowthDrop = prev.gdpGrowth - c.gdpGrowth;
      if (countryGrowthDrop > 2 && growthDiff < -0.3) {
        news.push({
          id: `propagation_growth_${id}_${turn}`,
          turn,
          text: `📡 Propagation : le ralentissement de ${COUNTRY_NAMES[id]} vous coûte ${Math.abs(growthDiff).toFixed(1)}% de croissance ce trimestre.`,
          type: 'propagation',
          sourceCountry: id,
        });
        break;
      }

      const countryInflationRise = c.inflation - prev.inflation;
      if (countryInflationRise > 5 && inflationDiff > 0.5) {
        news.push({
          id: `propagation_inflation_${id}_${turn}`,
          turn,
          text: `📡 Propagation : la surchauffe de ${COUNTRY_NAMES[id]} importe +${inflationDiff.toFixed(1)}% d'inflation chez vous.`,
          type: 'propagation',
          sourceCountry: id,
        });
        break;
      }
    }

    if (confidenceDiff < -5) {
      // Check if any major country had a confidence crash
      for (const id of otherId) {
        const c = countries[id];
        const prev = prevCountries?.[id];
        if (!prev) continue;
        if (prev.confidence - c.confidence > 10) {
          news.push({
            id: `propagation_confidence_${id}_${turn}`,
            turn,
            text: `📡 Propagation : la crise de ${COUNTRY_NAMES[id]} érode votre confiance (${confidenceDiff.toFixed(1)}).`,
            type: 'propagation',
            sourceCountry: id,
          });
          break;
        }
      }
    }
  }

  // Limit to 4 most relevant items (prioritize warnings and propagation)
  const sorted = [
    ...news.filter(n => n.type === 'propagation'),
    ...news.filter(n => n.type === 'warning'),
    ...news.filter(n => n.type === 'good'),
    ...news.filter(n => n.type === 'info'),
  ];

  return sorted.slice(0, 4);
}
