# 🌍 World State

![Build](https://img.shields.io/badge/build-passing-brightgreen) ![License](https://img.shields.io/badge/license-MIT-blue) ![React](https://img.shields.io/badge/React-18-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)

> Simulation géopolitique et économique en temps réel

![Screenshot](docs/screenshot-placeholder.png)

## Pourquoi ce jeu existe

**World State** est né d'un constat : les dynamiques économiques mondiales sont fascinantes mais difficiles à comprendre intuitivement. Combien de personnes savent réellement ce qu'implique une hausse des taux de la Fed pour l'Argentine ? Ou pourquoi l'hyperinflation turque affecte les réserves ghanéennes ?

Ce jeu permet d'**apprendre par l'expérience** : chaque décision de politique économique déclenche des effets en cascade, ancrés dans des données réelles (FMI/Banque mondiale 2024) et des leçons historiques. La propagation entre pays suit une matrice d'influence asymétrique (les États-Unis influencent le Ghana 40x plus que l'inverse).

## Installation rapide

```bash
git clone https://github.com/your-org/world-state
cd world-state
npm install
cp .env.example .env    # optionnel : ajouter votre clé Anthropic
npm run dev
```

## Jouer sans clé API

Le jeu fonctionne entièrement **sans clé API**. En mode dégradé :
- Les réactions de la presse, de l'opposition et des marchés sont générées depuis des modèles pré-écrits.
- Toutes les mécaniques économiques (propagation, inflation, dette) fonctionnent normalement.
- La clé API (`ANTHROPIC_API_KEY`) active uniquement les réactions IA contextuelles via Claude.

## Contribuer

Voir [CONTRIBUTING.md](CONTRIBUTING.md) pour les guidelines.

Pour ajouter un pays : [docs/ADD_COUNTRY.md](docs/ADD_COUNTRY.md)
Pour ajouter un événement : [docs/ADD_EVENT.md](docs/ADD_EVENT.md)
Pour configurer l'API : [docs/API_SETUP.md](docs/API_SETUP.md)

## Modèle économique

Le modèle suit la courbe de Phillips, la relation de Fisher et l'effet boule de neige de la dette. Voir [docs/ECONOMIC_MODEL.md](docs/ECONOMIC_MODEL.md) pour les détails.

## License

MIT © 2025
