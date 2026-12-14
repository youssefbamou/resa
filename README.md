# Résa

Application de réservation des salles du campus (F204, F205…, de 8h à 18h).

Stack : **Express** (Node.js) + **PostgreSQL** + HTML/CSS/JS, le tout lancé avec **Docker Compose**.

## Prérequis

| Outil                      | Version            | Remarque                                         |
| -------------------------- | ------------------ | ------------------------------------------------ |
| Git                        | 2.x                |                                                  |
| Docker + Docker Compose v2 | Docker 24 ou plus  | Windows : Docker Desktop **avec WSL 2** (Ubuntu) |
| Node.js                    | 26 (voir `.nvmrc`) | Seulement pour développer hors Docker            |

Pas de Docker ou pas de droits admin ? Utilisez **GitHub Codespaces** : sur GitHub, _Code → Codespaces → Create codespace on main_. Docker, Node et Git y sont déjà installés.

## Démarrer en 3 commandes

```bash
git clone https://github.com/youssefbamou/resa.git && cd resa
cp .env.example .env
docker compose up --build
```

Puis ouvrir **http://localhost:3000** (dans Codespaces : onglet _Ports_, port 3000).

## Développer

```bash
docker compose logs -f     # suivre les logs
docker compose down        # arrêter
docker compose down -v     # arrêter + effacer la base (elle sera recréée depuis db/init.sql)
npm run doctor             # vérifier son poste (Node, Docker, .env…)
npm run lint               # analyser le code (ESLint)
npm run format             # formater tout le code (Prettier)
npm test                   # lancer les tests unitaires (Jest)
```

Lancer l'application hors Docker (la base reste dans Docker) :

```bash
nvm use                    # lit .nvmrc (Windows / nvm-windows : nvm install 26 && nvm use 26)
npm ci
docker compose up -d db
npm run dev
```

### Variables d'environnement

Toutes sont listées dans `.env.example` (versionné, sans secret). Le fichier `.env` est local et **jamais versionné**.

| Variable                                            | Rôle                                                                                |
| --------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `PORT`                                              | Port de l'application sur votre machine (3000 par défaut)                           |
| `APP_ORIGIN`                                        | Seule origine autorisée à appeler l'API (CORS), `http://localhost:3000` par défaut  |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | Compte et base PostgreSQL                                                           |
| `PGPORT`                                            | Port de la base sur votre machine (5433, sur 127.0.0.1 uniquement)                  |
| `DATABASE_URL`                                      | Connexion à la base (sans mot de passe), utilisée hors Docker seulement             |
| `PGPASSWORD`                                        | Mot de passe de la base, lu par la bibliothèque `pg`, utilisé hors Docker seulement |

L'application refuse de démarrer, avec un message clair, si une variable obligatoire manque.

## Dépannage

| Symptôme                                             | Solution                                                                                         |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `POSTGRES_PASSWORD manquante`                        | `cp .env.example .env`                                                                           |
| `port is already allocated` (3000 ou 5433)           | Changer `PORT` ou `PGPORT` dans `.env`                                                           |
| `Cannot connect to the Docker daemon`                | Lancer Docker Desktop (Linux : `sudo systemctl start docker`)                                    |
| Modif de `db/init.sql` ou du mot de passe sans effet | La base garde ses anciennes données : `docker compose down -v` puis `docker compose up --build`  |
| Windows : erreurs de fins de ligne ou lenteurs       | Travailler dans WSL 2 (Ubuntu), pas dans PowerShell, et cloner dans `~` plutôt que dans `/mnt/c` |
| Mot de passe avec `@`, `:` ou `/`                    | Éviter ces caractères : ils cassent l'URL de connexion                                           |

## Contribuer

### Messages de commit : Conventional Commits

Chaque message suit le format `type(portée optionnelle): description` ([conventionalcommits.org](https://www.conventionalcommits.org/fr/)) :

| Type       | Quand l'utiliser                           | Exemple                                                       |
| ---------- | ------------------------------------------ | ------------------------------------------------------------- |
| `feat`     | nouvelle fonctionnalité                    | `feat(bookings): refuser les créneaux qui se chevauchent`     |
| `fix`      | correction de bug                          | `fix(api): renvoyer 400 si la date de fin est avant le début` |
| `docs`     | documentation                              | `docs: ajouter la section Dépannage`                          |
| `chore`    | outillage, configuration                   | `chore(git): installer husky`                                 |
| `refactor` | réécriture sans changement de comportement | `refactor: extraire la validation`                            |
| `test`     | ajout ou correction de tests               | `test(bookings): couvrir les horaires 8h–18h`                 |
| `style`    | formatage, sans changement de code         | `style: formater avec Prettier`                               |

Ces messages servent à générer le `CHANGELOG.md`.

**C'est vérifié automatiquement** : `npm install` active les hooks Git ([Husky](https://typicode.github.io/husky/)), et le hook `commit-msg` lance [commitlint](https://commitlint.js.org/). Un commit comme `git commit -m "update"` est refusé.

### Avant chaque commit

Le hook `pre-commit` lance [lint-staged](https://github.com/lint-staged/lint-staged) : seuls les fichiers indexés (`git add`) sont analysés par ESLint et formatés par Prettier. Si ESLint trouve une erreur, le commit est refusé.

Le même hook lance [secretlint](https://github.com/secretlint/secretlint) sur les fichiers indexés : un fichier qui contient un secret (clé d'API, clé privée, chaîne de connexion PostgreSQL avec mot de passe…) bloque le commit. Configuration : `.secretlintrc.json`.

### Avant chaque push

Le hook `pre-push` lance `npm audit --audit-level=high` : le push est refusé tant qu'une dépendance a une vulnérabilité de niveau _high_ ou _critical_.

## Conventions de l'équipe

- Une branche par sujet (`feat/…`, `fix/…`, `chore/…`, `docs/…`), fusionnée dans `main` par **Pull Request relue**
- Commits conventionnels : `feat:`, `fix:`, `docs:`, `chore:`…
- Fichiers en `kebab-case` ou `nom.role.js`, variables JS en `camelCase`, colonnes SQL en `snake_case`
- Aucun secret dans le dépôt : un secret exposé est **changé**, pas caché
