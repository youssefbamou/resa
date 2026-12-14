# Definition of Done (DoD)

Un ticket passe dans **Done** seulement quand **toutes** ces conditions sont remplies. « Ça marche chez moi » ne suffit pas.

Ces cases sont reprises dans le modèle de Pull Request (`.github/pull_request_template.md`) : on les coche dans chaque PR.

## Le code

- [ ] Le travail est fait sur **une branche dédiée** (`feat/…`, `fix/…`, `chore/…`, `docs/…`), jamais directement sur `main`.
- [ ] Les messages de commit suivent **Conventional Commits** (vérifié par commitlint au hook `commit-msg`).
- [ ] Tous les **critères d'acceptation** du ticket sont remplis.

## La qualité

- [ ] `npm run lint` passe : **0 erreur**. Chaque alerte de `eslint-plugin-security` est corrigée ou justifiée.
- [ ] Le code est formaté par **Prettier** (fait automatiquement au hook `pre-commit`).
- [ ] `npm test` passe : **tous les tests sont verts**.
- [ ] Un bug corrigé a son **test de non-régression** (écrit avant la correction : il échouait, il passe).

## La sécurité

- [ ] **Aucun secret** dans le dépôt (vérifié par secretlint au hook `pre-commit`). Un secret exposé est changé, pas caché.
- [ ] `npm audit --audit-level=high` : **aucune vulnérabilité high ou critical** (hook `pre-push`).
- [ ] Les entrées sont **validées côté serveur**, les requêtes SQL sont **paramétrées**, et les données affichées passent par `textContent` (jamais `innerHTML`).
- [ ] Une erreur ne renvoie jamais de détail interne au client (pile d'appels, requête SQL).

## L'interface (si le ticket touche au front)

- [ ] Chaque champ a un `<label>`, tout est utilisable **au clavier**, le focus est visible.
- [ ] Les contrastes respectent **WCAG 2.1 AA** (texte ≥ 4,5:1).
- [ ] L'affichage fonctionne sur **mobile** (moins de 600 px de large).

## La revue et la livraison

- [ ] La Pull Request décrit **ce qui change et pourquoi**, avec les preuves (sortie de test, capture, exploit avant/après).
- [ ] La Pull Request est **relue** puis fusionnée dans `main` en **squash merge**.
- [ ] La documentation est à jour (README, `.env.example`) si le ticket change l'installation, les variables ou les commandes.
- [ ] `docker compose up --build` démarre toujours l'application depuis un clone neuf.
- [ ] Le ticket est **fermé** (`Closes #n` dans la PR) et se trouve dans la colonne **Done** du tableau.
