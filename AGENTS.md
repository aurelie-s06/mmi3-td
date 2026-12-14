# Ciné-club : instructions pour l'agent

TP R5.06 (BUT MMI 3) : synchroniser un catalogue de films avec TMDB et alerter les utilisateurs des sorties.

## Projet

- AdonisJS 7, Lucid, SQLite (`tmp/db.sqlite3`), Inertia + React 19, client HTTP `ky`.
- `app/services/` : logique métier et appels TMDB. Les contrôleurs, jobs et commandes restent courts et appellent un service.
- `app/jobs/` : jobs de la file. `commands/` : commandes `ace`.
- `inertia/` : pages et composants React. Les données passent par `app/transformers/`.

## Commandes

- `npm run dev` : serveur sur http://localhost:3333
- `node ace queue:work --all-queues` : worker, dans un second terminal. Sans option, il n'écoute que la file `default`
- `node ace migration:run` : migrations
- `node ace db:seed` : import des films et des utilisateurs de test
- `npm run typecheck` et `npm run lint` : à lancer après chaque modification

## Contraintes du TP

- Tout travail en arrière-plan passe par `@adonisjs/queue`, driver `database`. Jamais de `cron` système, `node-cron`, `setInterval` ni de traitement lancé pendant une requête HTTP.
- Deux files : `tmdb` (appels TMDB) et `mails` (emails).
- Planifications et calcul de « aujourd'hui » en `Europe/Paris` : le serveur tourne en UTC (`TZ=UTC`).
- Les emails passent par `@adonisjs/mail`. En local, uniquement vers MailDev (port 1025).

## Conventions

- Fichiers en `snake_case`, classes en `PascalCase`, code en anglais, commentaires et textes affichés en français.
- Commits courts de style conventionnel, en français : `feat:`, `fix:`, `docs:`, `style:`.
- Avancer une étape du TP à la fois. En cas de doute, poser la question avant de coder.

## Interdits

- Ne jamais afficher ni commiter `.env` : il contient les clés TMDB.
- Ne pas modifier une migration déjà jouée : en créer une nouvelle.
- Ne pas modifier `database/schema.ts` ni `.adonisjs/` à la main : ils sont générés.
- Ne pas rédiger `README.md` : il doit être écrit par l'étudiante. Proposer des faits ou des questions, pas le texte.
