# Ajouter un pays

1. Ajoutez l'ID à `CountryId` dans `src/engine/types.ts`
2. Ajoutez les données initiales dans `src/engine/countries.ts` en suivant la structure `CountryState`
3. Ajoutez les multiplicateurs de propagation dans `src/engine/propagation.ts`
4. Ajoutez les coordonnées SVG dans `src/components/WorldMap.tsx`

## Sources de données

Utilisez les données IMF World Economic Outlook et Banque Mondiale pour l'année de référence.

## Champs requis

- `id`, `name`, `flag`, `tier`, `currency`
- `population`, `gdp`, `gdpGrowth`, `inflation`, `unemployment`
- `debtRatio`, `reserves`, `interestRate`, `moneySupply`, `tradeBalance`
- `confidence`, `creditRating`, `popularity`
- `relations` : relations avec tous les autres pays (0 = neutre)
