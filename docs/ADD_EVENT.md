# Ajouter un événement mondial

Dans `src/engine/events.ts`, ajoutez un objet `WorldEvent` :

```typescript
{
  id: 'mon_evenement',
  title: 'Titre de l\'événement',
  description: 'Description détaillée',
  lesson: 'Leçon historique réelle',
  probability: 0.05,  // 5% par tour
  cooldownTurns: 8,   // 8 tours avant de pouvoir se reproduire
  effects: {
    usa: { gdpGrowth: -1.0, confidence: -8 },
    // autres pays...
  },
  triggeredBy: (world) => world['usa'].inflation > 8,  // optionnel
}
```

## Bonnes pratiques

- Basez les effets sur des données historiques réelles
- Ajoutez une leçon éducative avec une référence précise
- Calibrez la `probability` selon la rareté historique
- Utilisez `triggeredBy` pour les événements conditionnels
