# Changelog

Toutes les évolutions notables de Résa sont listées ici, une section par version.
Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/), et les numéros de version suivent [Semantic Versioning](https://semver.org/lang/fr/).
Les entrées sont construites à partir des messages de commit [Conventional Commits](https://www.conventionalcommits.org/fr/) : `feat` → Ajouté, `fix` → Corrigé, `fix(securite)` → Sécurité, `chore` et `docs` → Outillage et documentation.

## [1.0.0] - 2026-12-14

Première version livrable : environnement reproductible, workflow Git outillé, failles de sécurité corrigées, règles métier testées, interface accessible et responsive.

### Sécurité

- Injection SQL dans la recherche : requête paramétrée ; les jokers `%` et `_` sont échappés (#27, ticket #12)
- XSS stockée via les titres de réservation : plus de `innerHTML` alimenté par des données, tout passe par `textContent` (#28, ticket #13)
- Dépendances vulnérables : `lodash` retiré, `express` mis à jour en 4.x. `npm audit` est passé de 5 vulnérabilités *high* à 0 (#26, ticket #11)
- En-têtes HTTP : helmet avec une Content-Security-Policy, CORS limité à `APP_ORIGIN`, `X-Powered-By` supprimé. Une erreur 500 ne renvoie plus la pile d'appels (#29, ticket #14)
- `.env` retiré du dépôt, plus de mot de passe dans le code, et l'ancien mot de passe n'est plus utilisé (rotation) (#1, ticket #4)

### Corrigé

- Une réservation qui englobe un créneau existant (10h30–13h30 sur un cours de 11h–13h) était acceptée : elle est maintenant refusée (409) (#30, ticket #15)
- Une réservation de nuit sur deux jours (23h–1h) était acceptée : une réservation doit commencer et finir le même jour (#30)
- Une date de fin avant la date de début provoquait une erreur 500 : les entrées sont validées, avec des codes HTTP justes (201, 400 et 409) (#31, ticket #16)
- Interface accessible (WCAG 2.1 AA) : `lang="fr"`, HTML sémantique, un `<label>` par champ, un vrai `<button>` utilisable au clavier, des contrastes de 4,5:1 minimum, un focus visible et un message annoncé aux lecteurs d'écran (#34, ticket #17)
- Interface utilisable sur mobile : balise `viewport`, largeur fluide, panneaux empilés sous 600 px (#36, ticket #18)

### Ajouté

- Démarrage en 3 commandes avec Docker Compose (application + PostgreSQL 17), Dockerfile non-root, README avec les prérequis et une section Dépannage (#1, tickets #2 à #5)
- Tests unitaires Jest des règles métier, de la validation et des codes HTTP du contrôleur : 36 tests (#30, #31)

### Outillage et documentation

- Version de Node fixée à 26 (`.nvmrc`, `engines`) (#1, ticket #3)
- Configuration d'éditeur partagée : `.editorconfig`, `.gitattributes` (LF) et extensions VS Code recommandées (#22, ticket #6)
- Branche `main` protégée : Pull Request obligatoire, force push et suppression interdits (ticket #7)
- Conventional Commits vérifiés par commitlint au hook `commit-msg` (#23, ticket #8)
- ESLint et Prettier, lancés sur les fichiers indexés au `pre-commit` avec lint-staged (#24, ticket #9)
- secretlint au `pre-commit`, qui bloque les secrets et les chaînes de connexion avec mot de passe (#25, ticket #10)
- `npm audit --audit-level=high` au `pre-push` (#26, ticket #11)
- Analyse statique de sécurité avec `eslint-plugin-security` (#33, ticket #32)
- Definition of Ready, Definition of Done, et modèle de Pull Request qui reprend la DoD (#37, ticket #19)

## [0.1.0] - 2026-11-26

Version de départ fournie par l'enseignant (`peauc/resa-starter`) : réservation des salles avec Express, PostgreSQL et HTML/CSS/JS. Elle ne fonctionnait que sur le poste de son auteur, et contenait des failles et des bugs volontaires.

[1.0.0]: https://github.com/youssefbamou/resa/compare/7102662...v1.0.0
[0.1.0]: https://github.com/youssefbamou/resa/tree/7102662
