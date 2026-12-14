# Ciné-club

TP R5.06 (BUT MMI 3) : un catalogue de films synchronisé avec TMDB, en AdonisJS 7 + Inertia/React.

## Étape 0 : installation et prise en main

### Ce que j'ai compris du besoin

Le but du TP est de garder un catalogue de films à jour avec TMDB et de prévenir les utilisateurs quand un film sort. On part d'un fork du projet du prof, parce que la base est déjà faite : inscription et connexion, import des films populaires depuis TMDB, affichage du catalogue (accueil, liste, fiche d'un film) et routes pour les avis. Le travail du TP se concentre donc sur la synchronisation et les alertes, et chaque étape reste visible dans mon historique Git.

### Les commandes que j'ai lancées

```bash
git clone https://github.com/aurelie-s06/mmi3-td.git
cd mmi3-td
npm install
cp .env.example .env
node ace generate:key
```

Ensuite, j'ai rempli `TMDB_API_KEY` et `TMDB_READ_ACCESS_TOKEN` dans le `.env` avec mes clés TMDB. Ce fichier n'est pas commité, puisqu'il contient mes clés.

```bash
node ace migration:run
node ace db:seed
npm run dev
```

`migration:run` crée les tables `users` et `movies` dans `tmp/db.sqlite3`. `db:seed` importe les films populaires depuis TMDB et ajoute des utilisateurs de test. `npm run dev` lance le serveur sur http://localhost:3333.

### À quoi sert `AGENTS.md`, et pourquoi `CLAUDE.md` ne contient que `@AGENTS.md`

`AGENTS.md`, c'est le fichier d'instructions pour un agent IA qui travaille sur le projet. On y trouve la stack, l'organisation des dossiers (la logique dans `app/services/`, des contrôleurs courts, les données qui passent par les transformers), les commandes utiles, les contraintes du TP (tout ce qui tourne en arrière-plan passe par `@adonisjs/queue`, les dates sont en Europe/Paris, les mails passent par MailDev en local), les conventions de code et de commits, et ce qui est interdit : afficher ou commiter le `.env`, modifier une migration déjà jouée ou les fichiers générés, et rédiger ce README à ma place.

C'est un format partagé entre plusieurs outils, mais Claude Code, lui, lit `CLAUDE.md`. Avec `@AGENTS.md`, `CLAUDE.md` importe simplement le contenu d'`AGENTS.md`. Les consignes restent donc dans un seul fichier : pas de doublon, et rien à mettre à jour à deux endroits.

### Ce que l'IA m'a proposé

L'IA m'a proposé un `AGENTS.md` déjà bien structuré : stack, organisation des dossiers, commandes, contraintes du TP et interdits. J'ai gardé ces parties telles quelles, parce qu'elles reprennent les consignes du sujet et l'organisation du projet de départ.

J'ai ajouté deux règles dans les conventions :

- **Commits courts de style conventionnel, en français** (`feat:`, `fix:`, `docs:`, `style:`) : je veux un historique lisible où l'on voit ce que chaque commit fait, dans la même langue que le reste de mes textes.
- **Avancer une étape du TP à la fois et poser la question en cas de doute** : sans ça, l'agent a tendance à prendre de l'avance et à coder des choses que je n'ai pas encore demandées ou comprises. Je préfère valider chaque étape avant de passer à la suivante.

### Comment j'ai vérifié que le catalogue s'affichait

D'abord en base : après le seed, la table `movies` contient 99 films. Le seeder récupère les 5 premières pages des films populaires de TMDB, soit environ 100 films ; il en manque sûrement un à cause d'un doublon entre deux pages.

Ensuite dans le navigateur, avec `npm run dev` :

- `/` : la page d'accueil affiche bien les films ;
- `/movies` : la liste du catalogue avec les affiches et les titres ;
- `/movies/:id` : en cliquant sur un film, j'arrive sur sa fiche.
