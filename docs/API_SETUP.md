# Configuration de l'API Anthropic

## Obtenir une clé API

1. Créez un compte sur [console.anthropic.com](https://console.anthropic.com)
2. Naviguez vers API Keys
3. Créez une nouvelle clé

## Configuration locale

```bash
cp .env.example .env
# Éditez .env et ajoutez :
ANTHROPIC_API_KEY=sk-ant-...
```

## Déploiement Vercel

Dans les paramètres du projet Vercel :
- Ajoutez la variable d'environnement `ANTHROPIC_API_KEY`
- La fonction edge `api/anthropic.ts` lira automatiquement cette variable

## Mode dégradé

Sans clé API, le jeu utilise des réactions pré-écrites dans `src/ai/prompts.ts` (objet `FALLBACK_REACTIONS`). Toutes les mécaniques de jeu restent fonctionnelles.
