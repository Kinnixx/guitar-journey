# Guitar Journey

Journal de pratique de guitare : répertoire, séances, régularité et progression, sans compétition.

## Développement

Node.js 24 et npm sont recommandés.

```sh
npm ci
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
```

Sans configuration, la racine indique que le journal web n’est pas connecté. **/demo** ouvre le prototype local, conserve les mêmes clés de navigateur et ne synchronise rien. Un compte web neuf démarre sans données de démonstration ni import automatique.

## Premier jalon web

La branche prépare l’inscription par e-mail, la connexion, la déconnexion et le stockage des morceaux et des séances dans PostgreSQL. Chaque journal est privé. Les contrôles automatisés vérifient la migration et l’isolation dans un PostgreSQL embarqué, pas l’intégration avec un projet hébergé.

Voir [le protocole de recette](docs/WEB_FOUNDATION.md) et [la feuille de route](docs/ROADMAP.md).
