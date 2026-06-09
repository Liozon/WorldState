# Contribuer à World State

Merci de votre intérêt pour World State ! Ce guide explique comment contribuer.

## Processus

1. Forkez le dépôt
2. Créez une branche (`git checkout -b feat/ma-contribution`)
3. Commitez vos changements (`git commit -m 'feat: ...'`)
4. Poussez (`git push origin feat/ma-contribution`)
5. Ouvrez une Pull Request

## Ajouter un pays

Voir [docs/ADD_COUNTRY.md](docs/ADD_COUNTRY.md).

## Ajouter un événement

Voir [docs/ADD_EVENT.md](docs/ADD_EVENT.md).

## Tests

Toute nouvelle fonctionnalité doit inclure des tests dans `tests/`.

```bash
npm test
```

## Code style

- TypeScript strict
- Fonctions pures pour la logique économique
- Composants React fonctionnels
