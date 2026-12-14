# Definition of Ready (DoR)

Un ticket peut passer de **Backlog** à **Ready**, puis être commencé, seulement quand **toutes** ces conditions sont remplies. Sinon, on le précise avant d'écrire la moindre ligne de code.

## Le besoin est clair

- [ ] Le titre décrit le problème ou le besoin, pas la solution (ex. : « On peut réserver une salle déjà occupée »).
- [ ] La description explique **le contexte** : qui est gêné, dans quel cas, et comment reproduire le bug.
- [ ] Les **critères d'acceptation** sont écrits sous forme de cases à cocher, et chacun est vérifiable (un test, une commande, une capture).

## Le ticket est rangé

- [ ] Il a au moins une **étiquette** : `env`, `git`, `securite`, `ui-metier`, `bug` ou `agile`.
- [ ] Il est dans le **tableau GitHub Projects** de l'équipe.
- [ ] Il est **assez petit** pour tenir dans une seule Pull Request. Sinon, on le découpe en plusieurs tickets.

## On sait comment le faire

- [ ] Les dépendances sont identifiées : un autre ticket à finir avant, une bibliothèque à installer, un accès à obtenir.
- [ ] Pour un bug : on sait le **reproduire**. Le test qui le reproduit sera écrit avant la correction.
- [ ] Pour une faille de sécurité : on sait comment la **démontrer**. L'exploit ira dans la description de la PR.
- [ ] Une personne s'est assigné le ticket.
