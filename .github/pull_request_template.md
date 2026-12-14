Closes #

## Ce qui change et pourquoi

<!-- Le problème, puis la solution, en quelques lignes. Pour un bug ou une faille : la démonstration avant/après. -->

## Definition of Done

<!-- Cocher chaque case (voir docs/definition-of-done.md). Si une case ne s'applique pas, la barrer et expliquer pourquoi. -->

### Code

- [ ] Branche dédiée, commits au format Conventional Commits
- [ ] Tous les critères d'acceptation du ticket sont remplis

### Qualité

- [ ] `npm run lint` : 0 erreur, alertes de sécurité corrigées ou justifiées
- [ ] `npm test` : tous les tests sont verts
- [ ] Bug corrigé = test de non-régression ajouté

### Sécurité

- [ ] Aucun secret dans le code ni dans les fichiers versionnés
- [ ] `npm audit --audit-level=high` : aucune vulnérabilité high ou critical
- [ ] Entrées validées côté serveur, SQL paramétré, pas de `innerHTML` avec des données

### Interface (si concernée)

- [ ] Labels, clavier et focus visible, contrastes WCAG AA
- [ ] Affichage correct sur mobile (< 600 px)

### Livraison

- [ ] Preuves jointes (sortie de test, capture, exploit avant/après)
- [ ] Documentation à jour (README, `.env.example`) si nécessaire
- [ ] `docker compose up --build` démarre toujours l'application
