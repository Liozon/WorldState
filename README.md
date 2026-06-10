# 🌌 World State

![Build](https://img.shields.io/badge/build-passing-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)
![React](https://img.shields.io/badge/React-18-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Vite](https://img.shields.io/badge/Vite-5-purple)

> **Un jeu de stratégie géopolitique expérimental** — dirigez une nation fictive à travers des crises économiques mondiales. Chaque décision a des conséquences en cascade.

---

## 🎮 C'est quoi World State ?

World State est un **jeu de gestion économique et géopolitique tour par tour**, inspiré de Civilization et Democracy, dans un univers de nations intergalactiques fictives.

Vous dirigez l'une des 8 nations de la galaxie — de la superpuissance **Solara Prime** au petit état fragile **Auron** — à travers des trimestres de politique économique : taux d'intérêt, réformes fiscales, diplomatie, alliances, projets structurels, conflits territoriaux...

Le moteur économique est ancré dans de vraies dynamiques macroéconomiques :
- **Courbe de Phillips** (inflation ↔ chômage)
- **Relation de Fisher** (taux réels)
- **Effet boule de neige de la dette**
- **Propagation asymétrique** entre nations (les décisions d'une superpuissance affectent les petits états bien plus que l'inverse)

---

## ✨ Fonctionnalités

| Système | Description |
|---|---|
| 🏛️ **8 nations fictives** | Chacune avec traits passifs uniques, économie distincte, objectifs propres |
| 📊 **Moteur macro-économique** | Phillips curve, Fisher equation, debt snowball, credit rating |
| 🎯 **Jeu tour par tour** | Une action par trimestre → résumé de tour → monde qui réagit |
| 🌍 **Propagation mondiale** | Les crises se propagent entre nations via une matrice d'influence |
| ⚡ **Événements en chaîne** | Un événement peut en déclencher un autre (ex : crise financière → fuite des capitaux) |
| 🗳️ **Élections** | Tous les 8 tours — popularité < 25 = défaite électorale |
| 🤝 **Diplomatie active** | Sanctions, accords commerciaux, embargos, contre-sanctions IA |
| 🏗️ **Projets structurels** | 14 projets multi-tours avec effets permanents (transition énergétique, plan numérique...) |
| 🗺️ **Territoires & armée** | Revendiquez des territoires pour leurs bonus de ressources |
| 🌐 **Alliances** | Rejoignez ou créez des blocs géopolitiques |
| 🧑‍💼 **Conseiller IA** | Suggestions contextuelles chaque tour |
| 📈 **Marchés mondiaux** | Énergie, bourse, or — avec effets sur votre économie |
| 🎭 **3 phases narratives** | Stabilisation → Expansion → Endgame avec crise mondiale obligatoire |
| 🏆 **Historique des parties** | Score, rang (F→S), sauvegardé localement |

---

## 🚀 Installation

```bash
git clone https://github.com/andant89/worldstate
cd worldstate
npm install
npm run dev
```

Ouvrez [http://localhost:5173](http://localhost:5173).

### Avec l'IA contextuelle (optionnel)

Le jeu fonctionne **entièrement sans clé API**. La clé Anthropic active uniquement les réactions IA narratives (commentaires de presse, opposition, marchés). Sans clé, des réactions pré-écrites sont utilisées — le gameplay est identique.

```bash
cp .env.example .env
# Ajoutez : VITE_ANTHROPIC_API_KEY=sk-ant-...
```

---

## 🧪 Projet expérimental

World State est un **projet expérimental en cours de développement actif**. Le modèle économique est une simplification volontaire de la réalité — certains paramètres sont approximatifs, d'autres délibérément exagérés pour servir le gameplay.

**Les connaisseurs en économie sont les bienvenus pour contribuer.** Si vous êtes économiste, étudiant en macro, ou passionné de politique économique, votre regard est précieux pour :

- 🔢 Améliorer les formules du moteur (`src/engine/calculator.ts`)
- 🌍 Affiner la matrice de propagation (`src/engine/propagation.ts`)
- 📋 Ajouter des événements historiquement plausibles (`src/engine/events.ts`)
- ⚖️ Équilibrer les décisions et leurs effets (`src/engine/decisions.ts`)
- 🏛️ Proposer de nouvelles mécaniques économiques

---

## 🤝 Contribuer

```bash
# Cloner et installer
git clone https://github.com/andant89/worldstate && cd worldstate && npm install

# Tests
npm test

# Build
npm run build
```

**Pour ajouter une nation** : copiez un pays dans `src/engine/countries.ts`, ajoutez son ID dans `CountryId`, créez ses objectifs dans `src/engine/objectives.ts`.

**Pour proposer une amélioration économique** : ouvrez une issue en décrivant la mécanique réelle que vous voulez modéliser et comment vous l'implémenteriez.

Les PRs sont bienvenues — maintenez les tests verts et le build propre.

---

## 🏗️ Architecture

```
src/
├── engine/          # Logique pure (pas de React)
│   ├── calculator.ts      # Moteur macro-économique
│   ├── countries.ts       # 8 nations + stats de départ
│   ├── decisions.ts       # ~25 décisions de politique
│   ├── events.ts          # ~16 événements mondiaux
│   ├── propagation.ts     # Matrice d'influence inter-nations
│   ├── objectives.ts      # Objectifs par nation
│   ├── projects.ts        # 14 projets structurels
│   ├── diplomacy.ts       # Système diplomatique
│   ├── alliances.ts       # Blocs géopolitiques
│   └── territories.ts     # Territoires & ressources
├── store/
│   └── gameStore.ts       # État global Zustand
├── components/            # UI React
└── hooks/                 # Hooks React
```

---

## 📄 Licence

MIT © 2025 — Projet communautaire, contributions bienvenues.
