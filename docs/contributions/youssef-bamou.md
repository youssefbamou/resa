# Note de contribution — Youssef Bamou

**Projet** : Résa, réservation des salles du campus. Module *Environnement de développement & outillage*, B3 DEV.
**Dépôt** : https://github.com/youssefbamou/resa · **Release** : [v1.0.0](https://github.com/youssefbamou/resa/releases/tag/v1.0.0), publiée le 14/12/2026
**Équipe** : une seule personne (moi)

## Contexte et façon de travailler

J'ai réalisé le projet seul, sur un PC Windows sans Docker. J'ai donc travaillé entièrement dans **GitHub Codespaces**, le « plan B » du cours.

J'ai travaillé avec un **assistant IA (Claude, d'Anthropic)**. Je le dis clairement, et c'est visible dans le dépôt : les commits qu'il a écrits portent la mention `Co-Authored-By: Claude`.

- **Claude** a écrit la plus grande partie du code, des tests, des fichiers de configuration et des descriptions de Pull Requests. Il m'a aussi expliqué chaque notion et guidé étape par étape.
- **Moi**, j'ai exécuté et vérifié chaque étape dans mon Codespace. J'ai fait les manipulations dans GitHub, produit les preuves (captures, tests, démonstrations), et validé les fusions. J'ai aussi travaillé à comprendre les notions pour pouvoir les expliquer, ce que j'ai préparé avec des QCM d'entraînement.

## Ce que j'ai fait moi-même

| Action | Où le voir |
|---|---|
| Créer le dépôt à partir du template `peauc/resa-starter` | dépôt `youssefbamou/resa` |
| Mettre en place mon environnement dans Codespaces et y lancer toutes les commandes (installation des outils, scripts, `docker compose`) | historique des commits |
| Lancer Résa avec Docker et vérifier qu'elle affiche les salles, avant et après les corrections | #1, #31 |
| Protéger la branche `main` (ruleset) et prouver qu'un `git push` direct est refusé | ticket #7 (capture) |
| Vérifier que commitlint refuse le commit `update` | PR #23 (capture) |
| Lancer les démonstrations de failles avant/après correction (injection SQL, chevauchement, validation, en-têtes) | commentaires des tickets #10 à #16 |
| Créer le tableau **GitHub Projects** « Résa » et y ranger les tickets (Backlog / Done) | tableau du projet |
| Mesurer le score **Lighthouse Accessibilité : 100/100** (mode mobile) | ticket #17 (capture) |
| Vérifier dans le navigateur que le titre piégé `<img src=x onerror=alert(1)>` s'affiche comme du texte | ticket #13 |
| Passer la version à 1.0.0 et publier la **release v1.0.0** (tag + notes de version) | PR #38, release v1.0.0 |
| Relire et fusionner des Pull Requests | PR #1, #22, #23 |

## Tickets et Pull Requests du projet

- **Environnement** : #2 à #6 → PR #1, #22
- **Git** : #7 (protection de `main`), #8 → #23, #9 → #24, #10 → #25
- **Sécurité** : #11 → #26 (dépendances), #12 → #27 (injection SQL), #13 → #28 (XSS), #14 → #29 (en-têtes HTTP), #32 → #33 (eslint-plugin-security)
- **Métier et interface** : #15 → #30 (chevauchement + tests Jest), #16 → #31 (validation 400/409), #17 → #34 (accessibilité), #18 → #36 (mobile)
- **Agilité** : #19 → #37 (DoR / DoD), #20 → #38 (release), #21 → cette note

## Difficultés rencontrées

- **Débuter avec Git et le terminal** : au début, j'ai ouvert PowerShell sur mon PC au lieu du terminal du Codespace. J'ai appris à distinguer mon poste de l'environnement de développement dans le cloud.
- **Une PR fermée au lieu d'être fusionnée** (#23) : j'ai cliqué sur « Close » au lieu de « Merge ». J'ai retenu la différence : rouge « Closed » = abandonnée, violet « Merged » = intégrée à `main`.
- **Les hooks Git** : après `npm install -D husky…`, mon premier commit « update » est passé. J'ai compris que les hooks ne s'activent qu'avec un `npm install` sans argument (script `prepare`).
- **Le squash merge et les branches empilées** : la PR #35 est entrée en conflit après le squash merge de #34. Elle a été refaite proprement à partir de `main` (#36).

## Ce que j'ai appris

- Qu'un projet professionnel doit démarrer **chez tout le monde en 3 commandes** : README, `.env.example`, version de Node fixée, Docker Compose.
- Travailler avec des **branches, des Pull Requests et une branche `main` protégée**, et écrire des commits au format **Conventional Commits**.
- Le *shift left* : détecter les problèmes le plus tôt possible avec les hooks (`pre-commit` : lint, format, secrets ; `commit-msg` ; `pre-push` : audit).
- Reconnaître et corriger les failles de l'**OWASP** vues dans Résa : injection SQL (requête paramétrée), XSS (`textContent` au lieu de `innerHTML`), dépendances vulnérables, mauvaise configuration (CORS, en-têtes), erreurs trop bavardes. Un secret exposé se **change**, il ne se cache pas.
- Écrire un **test qui reproduit un bug** avant de le corriger, et renvoyer les bons codes HTTP (400, 409).
- Rendre une interface **accessible** (labels, clavier, contrastes WCAG) et **responsive**.
- Pour réviser, j'ai fait des QCM d'entraînement : mes scores sont passés de **73 % à 93 %**.

## Ce que je ferais différemment

Je prendrais plus de temps pour écrire moi-même une partie du code, au lieu de surtout l'exécuter et le vérifier, et pour faire relire mes Pull Requests par une autre personne, puisque j'étais seul dans l'équipe.
