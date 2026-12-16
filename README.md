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

## Étape 1 : la file

### Ce que j'ai compris du besoin

Les mises à jour TMDB ne doivent pas tourner pendant une requête HTTP ni dans un `cron` : elles passent par une file `@adonisjs/queue` avec le driver `database`. Le serveur ajoute les jobs à la file, et un worker lancé à part les exécute.

### Fichiers créés ou modifiés

- `package.json` : mise à jour de `@adonisjs/core` (nécessaire pour la queue), ajout de `@adonisjs/queue` et de l'alias `#jobs/*`.
- `adonisrc.ts` : enregistre les commandes et le provider de la queue, et charge `start/scheduler.ts`.
- `config/queue.ts` : driver `database` par défaut, file `tmdb`, 5 jobs en parallèle, et jobs cherchés dans `app/jobs/`.
- `database/migrations/…_create_queue_tables.ts` : crée les tables `queue_jobs` et `queue_schedules`.
- `config/database.ts` : exclut ces deux tables de la génération du schéma, puisqu'elles n'ont pas de modèle.
- `start/env.ts` et `.env.example` : nouvelle variable `QUEUE_DRIVER`.
- `start/scheduler.ts` : vide pour l'instant, il accueillera les tâches planifiées.
- `AGENTS.md` : ajout de la commande du worker.

### Ce que l'IA a proposé, gardé, refusé ou corrigé

Je code moi-même et je ne demande à l'IA que quand je bloque. Sur cette étape, ce qu'elle m'a proposé en faisait plus que nécessaire : je lui ai fait simplifier le code. Elle avait aussi activé le mode WAL de SQLite, que j'ai fait enlever, parce que l'étape ne le demandait pas et que je ne voulais pas d'un réglage que je ne sais pas encore expliquer.

### Comment j'ai vérifié que ça marche

J'ai lancé `node ace migration:run` et vérifié que les tables `queue_jobs` et `queue_schedules` existent dans `tmp/db.sqlite3`. J'ai ensuite lancé le serveur (`npm run dev`) et le worker (`node ace queue:work --all-queues`) dans deux terminaux, sans erreur.

### À savoir expliquer

**À quoi servent le serveur et le worker, et pourquoi `--all-queues` ?** Le serveur répond aux requêtes et ajoute des jobs dans la file ; le worker est un processus à part qui récupère ces jobs et les exécute. Sans option, le worker n'écoute que la file `default` : nos jobs sont dans la file `tmdb`, donc sans `--all-queues` ils ne seraient jamais traités.

**Si le worker est arrêté et que le serveur tourne, que devient un job ajouté ?** Il n'est pas perdu : il est enregistré dans la table `queue_jobs` et reste en attente. Dès que je relance le worker, il le récupère et l'exécute.

**Si TMDB plante au 50ᵉ film, quelle différence entre une file et une boucle lancée par un `cron` ?** Avec une boucle, le script s'arrête au 50ᵉ film : la suite n'est pas faite, rien n'est retenté, et il faut tout relancer. Avec une file, chaque film est un job indépendant : seul celui qui a échoué est retenté plus tard, les autres continuent, et je sais exactement lequel a planté.

## Étape 2 : mise à jour d'un film

### Ce que j'ai compris du besoin

Il faut pouvoir mettre à jour un film déjà en base à partir de ses données TMDB actuelles, sans dupliquer le code de l'import et sans écrire en base pour rien.

### Fichiers créés ou modifiés

- `app/services/tmdb_service.ts` : nouvelle méthode `find()`, qui récupère le détail d'un film TMDB en français.
- `app/services/movie_service.ts` (créé) : `toMovieAttributes()` convertit un film TMDB en attributs de notre modèle `Movie`, et `updateFromTmdb()` met un film à jour et renvoie la liste des colonnes modifiées.
- `database/seeders/movie_seeder.ts` : utilise maintenant `toMovieAttributes()` au lieu de sa propre conversion.

### Ce que l'IA a proposé, gardé, refusé ou corrigé

J'ai codé cette étape moi-même, sans reprendre de code proposé par l'IA : je ne l'utilise que quand je bloque.

### Comment j'ai vérifié que ça marche

J'ai mis à jour les films depuis TMDB : seuls 44 films sur 99 ont une nouvelle date `updated_at`. Ce sont ceux qui avaient vraiment changé chez TMDB ; les 55 autres n'ont pas été réécrits.

### Pourquoi la conversion n'est écrite qu'une fois

Le seeder et la mise à jour ont besoin de la même conversion « film TMDB → film de notre base ». En la mettant dans une seule fonction, `toMovieAttributes()`, il n'y a qu'un endroit à modifier si on ajoute une colonne, et les deux ne peuvent pas diverger.

## Étape 3 : les jobs

### Ce que j'ai compris du besoin

La mise à jour de l'étape 2 doit tourner dans la file, film par film, pour qu'une erreur sur un film ne bloque pas les autres.

### Fichiers créés ou modifiés

- `app/jobs/update_movie.ts` : met à jour un seul film. Il est retenté 3 fois maximum, avec un délai qui augmente à chaque essai (à partir de 10 s).
- `app/jobs/update_all_movies.ts` : récupère l'id de tous les films et ajoute un job `UpdateMovie` par film dans la file `tmdb`.

### Ce que l'IA a proposé, gardé, refusé ou corrigé

J'ai codé cette étape moi-même, sans reprendre de code proposé par l'IA : je ne l'utilise que quand je bloque.

### Comment j'ai vérifié que ça marche

Dans un premier terminal, j'ai ajouté la mise à jour complète dans la file :

```bash
node ace repl
const Job = await importDefault('#jobs/update_all_movies')
await Job.dispatch({})
.exit
```

Mon worker (`node ace queue:work --all-queues`) tournait déjà dans un second terminal. Du coup, juste après le `dispatch`, la table `queue_jobs` contenait déjà **0 job** : le worker avait récupéré le job tout de suite, l'avait traité puis supprimé de la file. Après le passage du worker, il y avait toujours **0 job**. Si le worker est arrêté, le job reste en attente dans `queue_jobs` (1 job) jusqu'à ce qu'on le relance.

Dans la table `movies`, **1 film sur 99** a un nouvel `updated_at`. Ce n'est pas le cas de tous, parce qu'on n'écrit en base que si quelque chose a changé chez TMDB (étape 2) : tous les films avaient déjà été mis à jour vingt minutes plus tôt, et depuis, un seul avait changé chez TMDB. Les 98 autres, identiques, n'ont pas été réenregistrés.

Ensuite j'ai demandé a L'IA de faire des tests :

- **film absent de la base** : le job se termine sans erreur ;
- **404 chez TMDB** : un avertissement dans les logs, sans nouvel essai ;
- **TMDB en panne** : 3 nouveaux essais de plus en plus espacés, puis l'échec écrit dans les logs.

### Ce qui se passe avec un 404 ou si TMDB est en panne

- **Le film a été supprimé de notre base entre-temps** : le job s'arrête sans rien faire.
- **404, le film n'existe plus chez TMDB** : réessayer ne servirait à rien. Le job écrit un avertissement dans les logs et se termine normalement.
- **TMDB en panne ou autre erreur** : le job relance l'erreur, et la file le retente plus tard, avec un délai de plus en plus long. Après 3 nouveaus essais, `failed()` écrit l'erreur dans les logs avec l'id du film.

### À savoir expliquer

**Pourquoi un job par film plutôt qu'un seul job qui boucle sur tout ?** Avec une seule boucle, si TMDB plante au 50ᵉ film, les films suivants ne sont pas traités et le nouvel essai recommence tout depuis le premier film. Avec un job par film, seul le film en échec est refait, les autres continuent normalement, et le worker peut en traiter jusqu'à 5 en même temps (`concurrency: 5`).

## Étape 4 : planifier la synchronisation

### Ce que j'ai compris du besoin

Le catalogue doit se mettre à jour tout seul chaque nuit à 3h, heure de Paris, sans `cron` système : c'est la planification de `@adonisjs/queue` qui s'en charge.

### Fichiers créés ou modifiés

- `start/scheduler.ts` : planifie le job `UpdateAllMovies` de l'étape 3. `0 3 * * *` veut dire « tous les jours à 3h00 ».

### Ce que l'IA a proposé, gardé, refusé ou corrigé

Pour cette étape, c'est l'IA qui a écrit le code de `start/scheduler.ts`, à ma demande. Elle a aussi fait les tests.

### Comment ça a été vérifié

Tests faits par l'IA :

- **pas de doublon** : après deux démarrages du serveur, `node ace queue:scheduler:list` affiche toujours une seule planification, prévue à 02:00 UTC, donc 3h à Paris en hiver ;
- **déclenchement sans attendre 3h** : sur une copie du projet, `next_run_at` a été mis à `0` dans la table `queue_schedules`. Le worker a lancé le job tout de suite (`Run Count` est passé de 0 à 1), puis la prochaine exécution a été reprogrammée à 3h.

### À savoir expliquer

**Qui enregistre la planification, qui l'exécute ?** Le serveur l'enregistre dans la table `queue_schedules` à son démarrage. Le worker surveille cette table et lance le job quand l'heure est arrivée. Si le worker est arrêté à 3h, rien ne se lance à ce moment-là.

**Pourquoi redémarrer le serveur ne crée pas de doublon ?** La planification a un identifiant fixe, `update-all-movies`. Si elle existe déjà, elle est mise à jour au lieu d'être ajoutée.

**Pourquoi préciser le fuseau horaire ?** Par défaut, la file utilise l'heure UTC. Sans `Europe/Paris`, le job se lancerait à 4h en hiver et à 5h en été.

## Étape 5 : la commande `movies:sync`

### Ce que j'ai compris du besoin

Il faut pouvoir relancer la mise à jour à la main depuis le terminal, pour un seul film ou pour tout le catalogue, sans attendre 3h du matin.

### Fichiers créés ou modifiés

- `commands/movies_sync.ts` (créé) : la commande `movies:sync`. Elle réutilise le service de l'étape 2 et les jobs de l'étape 3.

| Commande                          | Effet                                                              |
| --------------------------------- | ------------------------------------------------------------------ |
| `node ace movies:sync 42`         | met à jour le film 42 tout de suite et affiche les changements     |
| `node ace movies:sync 42 --queue` | ajoute un job `UpdateMovie` dans la file, traité par le worker     |
| `node ace movies:sync --all`      | ajoute le job `UpdateAllMovies` dans la file, traité par le worker |

### Ce que l'IA a proposé, gardé, refusé ou corrigé

Pour cette étape, c'est l'IA qui a écrit le code de la commande, à ma demande. Elle a aussi fait les tests.

### Comment ça a été vérifié

Tests faits par l'IA :

- **film modifié à la main en base** (titre, synopsis et date) : le tableau affiche les 3 changements, avec le synopsis tronqué à 50 caractères ;
- **même commande relancée** : un message indique que le film est déjà à jour ;
- **sans argument, identifiant inconnu ou film absent de TMDB** : une erreur claire et un code de sortie à 1 ;
- **`--queue` et `--all`** : les jobs sont ajoutés à la file, puis traités par le worker.

### À savoir expliquer

**Pourquoi un code de sortie non nul en cas d'erreur ?** `0` veut dire que tout s'est bien passé. Avec un autre code, un script qui lance la commande sait qu'elle a échoué.

**Pourquoi `--all` n'affiche pas de tableau ?** La commande ajoute seulement un job dans la file. C'est le worker qui fait les mises à jour, dans un autre process.

## Étape 6 : importer les prochaines sorties

### Ce que j'ai compris du besoin

Le seeder n'importe que les films populaires, donc il n'y avait presque aucun film à venir en base (4 sur 99). Il faut ajouter chaque nuit les films qui sortent bientôt en France, sans créer de doublons.

### Fichiers créés ou modifiés

- `app/services/tmdb_service.ts` : `upcoming()` lit une page des prochaines sorties en France. `find()` renvoie maintenant la date de sortie française.
- `app/services/movie_service.ts` : `importUpcoming()` parcourt 5 pages maximum, garde les films qui sortent aujourd'hui ou plus tard, et compte les films ajoutés et mis à jour.
- `app/jobs/import_upcoming_movies.ts` (créé) : le job qui lance l'import, dans la file `tmdb`.
- `commands/movies_upcoming.ts` (créé) : la commande `movies:upcoming`. Avec `--queue`, c'est le worker qui fait l'import.
- `start/scheduler.ts` : planifie l'import chaque nuit à 1h, avant la synchronisation de 3h.
- `database/seeders/movie_seeder.ts` : importe aussi les prochaines sorties, avec la même fonction.

### Ce que l'IA a proposé, gardé, refusé ou corrigé

Pour cette étape, c'est l'IA qui a écrit le code, à ma demande. Elle a aussi fait les tests.

### Comment ça a été vérifié

Tests faits par l'IA :

- **premier import** : 43 films ajoutés et 3 mis à jour. Les films à venir sont passés de 4 à 48 ;
- **deuxième import juste après** : 0 ajouté, 0 mis à jour, donc aucun doublon ;
- **import puis synchronisation complète par le worker** : les dates de sortie françaises sont conservées ;
- **seeder relancé** : toujours 142 films, sans doublon.

### Le problème rencontré : la date de sortie

TMDB ne donne pas la même date partout : la liste des prochaines sorties donne la date française, mais le détail d'un film donne la date mondiale. Par exemple, « Tabloïd » sort le 6 janvier 2027 en France, mais le détail indiquait le 10 décembre 2026. La synchronisation de 3h aurait donc remplacé les bonnes dates. Pour corriger ça, `find()` demande aussi les dates par pays (`release_dates`) et garde la première sortie en salle en France.

### À savoir expliquer

**Pourquoi l'import ne crée pas de doublon ?** `firstOrNew` cherche d'abord le film avec son identifiant TMDB. S'il existe, il est mis à jour, sinon il est créé. En plus, la colonne `tmdb_id` est unique en base.

**Pourquoi planifier l'import à 1h et pas à 2h ?** Il doit passer avant la synchronisation de 3h. Et la nuit du passage à l'heure d'été, 2h du matin n'existe pas.

## Étape 7 : la section « Prochainement au cinéma »

### Ce que j'ai compris du besoin

La page d'accueil doit présenter les 6 prochaines sorties, de la plus proche à la plus lointaine, avec leur date de sortie en toutes lettres. La bannière ne doit jamais montrer un film qui n'est pas encore sorti.

### Fichiers créés ou modifiés

- `app/controllers/home_controller.ts` : récupère les 6 films à venir et limite la bannière aux films déjà sortis.
- `app/services/movie_service.ts` : `todayInParis()` donne la date du jour à Paris, pour l'import et pour l'accueil.
- `app/models/movie.ts` et `app/transformers/movie_transformer.ts` : ajoutent la date en toutes lettres (`releaseDateText`) et l'envoient à la page.
- `inertia/components/movie_rail.tsx` et `inertia/components/movie_card.tsx` : nouvelle option `upcoming`, qui cache « Tout voir » et affiche la date à la place de l'année et de la note.
- `inertia/pages/home.tsx` : affiche le nouveau rail.

### Ce que l'IA a proposé, gardé, refusé ou corrigé

Pour cette étape, c'est l'IA qui a écrit le code, à ma demande. Elle a aussi fait les tests et rédigé.

### Comment ça a été vérifié

Tests faits par l'IA :

- **ordre et dates** : le rail affiche 6 films, du 15 au 16 décembre 2026 ;
- **bannière** : avec un film pas encore sorti placé en tête de la popularité, la bannière montre toujours un film déjà sorti ;
- **aucun film à venir** : la liste envoyée à la page est vide, et le rail ne s'affiche pas quand sa liste est vide.

### À savoir expliquer

**Pourquoi calculer la date du jour à Paris ?** Le serveur est en UTC. Entre minuit et 1h du matin à Paris (2h en été), il croit être encore la veille.

**Pourquoi la date est-elle mise en forme côté serveur ?** Un navigateur réglé sur un autre fuseau horaire pourrait afficher le jour d'avant.

## Étape 8 : suivre un film à venir

### Ce que j'ai compris du besoin

Un utilisateur connecté peut demander à être averti de la sortie d'un film. Il reçoit un email de confirmation.

### Fichiers créés ou modifiés

- `config/mail.ts`, `start/env.ts` et `.env.example` : installation de `@adonisjs/mail`, avec un envoi vers MailDev en local.
- `database/migrations/…_create_movie_follows_table.ts` : crée la table `movie_follows`, qui relie un utilisateur à un film. `notified_at` reste vide tant que l'alerte n'est pas envoyée.
- `app/models/movie_follow.ts` : le modèle d'un suivi, relié à l'utilisateur et au film.
- `app/controllers/movie_follows_controller.ts` : `store` crée le suivi, `destroy` le supprime.
- `app/jobs/send_follow_confirmation.ts` : envoie l'email de confirmation, dans la file `mails`.
- `app/services/movie_service.ts` : `isUpcoming()`, la règle « pas encore sorti », utilisée par le contrôleur et par l'affichage.
- `start/routes.ts` : les deux routes, réservées aux utilisateurs connectés.
- `inertia/pages/movies/show.tsx` : le bouton « M'avertir à la sortie » ou « Ne plus suivre ».

### Ce que l'IA a proposé, gardé, refusé ou corrigé

J'ai codé cette étape moi-même, et j'ai créé et lancé la migration dans le terminal. J'ai bloqué sur trois erreurs, que l'IA m'a aidée à corriger :

- **l'email bloquait la page** : j'appelais `mail.send()` directement dans le contrôleur. La réponse attendait l'envoi, et si le serveur mail était éteint, la page plantait avec une erreur 500. L'envoi est maintenant fait par le job `SendFollowConfirmation`, dans la file `mails`, qui le retente plus tard en cas de panne ;
- **« Ne plus suivre » ne supprimait rien** : la route s'appelait `:id`, mais le contrôleur lisait `params.movie_id`. L'identifiant valait donc `undefined` et aucun suivi n'était trouvé. Les deux noms sont maintenant alignés ;
- **le job échouait en arrière-plan** : l'email a besoin de l'utilisateur, du film et de sa date en toutes lettres. Le job charge maintenant ces relations avec `preload`. Il vérifie aussi que le suivi existe encore, au cas où l'utilisateur l'a supprimé avant l'envoi.

### Comment j'ai vérifié que ça marche

J'ai fait les tests à la main, avec le serveur, le worker et MailDev lancés dans trois terminaux :

- **visiteur non connecté** : le bouton n'apparaît pas, et après une déconnexion, un clic sur le bouton renvoie vers la page de connexion ;
- **serveur mail éteint** : la page répond tout de suite, le worker affiche l'erreur et le job reste dans `queue_jobs` ;
- **serveur mail rallumé** : l'email arrive dans MailDev, et `queue_jobs` se vide ;
- **film déjà sorti** : pas de bouton, et même depuis une page restée ouverte, le suivi est refusé ; rien n'est ajouté dans `movie_follows` ;
- **suivre deux fois le même film** : un seul suivi est enregistré, et un `insert` en double dans la base renvoie `UNIQUE constraint failed`.

### À savoir expliquer

**Pourquoi un job pour envoyer l'email ?** Le contrôleur ajoute seulement un job dans la file, puis répond. C'est le worker qui envoie l'email. Si le serveur mail est en panne, la requête fonctionne quand même.

**Que se passe-t-il si un film ou un utilisateur est supprimé ?** Grâce à `onDelete('CASCADE')`, la base supprime aussi ses suivis.

**Pourquoi la contrainte `unique` en base ?** Elle empêche un utilisateur de suivre deux fois le même film, même si deux requêtes arrivent en même temps.

## Étape 9 : envoyer les alertes de sortie

### Ce que j'ai compris du besoin

Le jour où un film suivi sort, l'utilisateur reçoit un email. Chaque alerte n'est envoyée qu'une seule fois, même si le job tourne plusieurs fois.

### Fichiers créés ou modifiés

- `app/services/movie_service.ts` : `findPendingAlerts()` cherche les suivis dont le film est sorti aujourd'hui ou avant et dont l'alerte n'est pas encore envoyée (`notified_at` vide).
- `app/jobs/notify_movie_releases.ts` (créé) : récupère ces suivis et ajoute un job `SendReleaseAlert` par suivi dans la file `mails`.
- `app/jobs/send_release_alert.ts` (créé) : envoie l'email d'un seul suivi, puis remplit `notified_at`. Il est retenté 3 fois maximum, avec un délai qui augmente à chaque essai (à partir de 10 s).
- `start/scheduler.ts` : planifie `NotifyMovieReleases` chaque jour à 8h, heure de Paris.

### Ce que l'IA a proposé, gardé, refusé ou corrigé

J'ai codé cette étape moi-même. J'ai bloqué sur le texte de l'email : j'avais écrit `/n/n` au lieu de `\n\n` pour les retours à la ligne. L'email affichait donc les caractères `/n/n` tels quels, sans aller à la ligne. L'IA m'a montré qu'un retour à la ligne s'écrit avec un antislash (`\n`), et l'a corrigé.

### Comment j'ai vérifié que ça marche

J'ai fait les tests à la main, avec le serveur, le worker et MailDev lancés dans trois terminaux. J'ai passé la date d'un film suivi à aujourd'hui, puis lancé `NotifyMovieReleases` depuis `node ace repl`, sans attendre 8h :

- **film qui sort aujourd'hui** : l'email arrive dans MailDev, et `notified_at` est rempli ;
- **job relancé une deuxième fois** : aucun deuxième email ;
- **suivi supprimé avant l'envoi** : aucun email ;
- **sortie repoussée** : aucun email ;
- **serveur mail éteint** : le worker affiche l'erreur et `notified_at` reste vide. Une fois MailDev relancé, l'email arrive au nouvel essai.

### À savoir expliquer

**Pourquoi un job par alerte ?** Si l'envoi échoue pour un utilisateur, seule son alerte est retentée. Les autres partent normalement.

**Comment éviter d'envoyer deux fois la même alerte ?** `notified_at` n'est rempli qu'après l'envoi réussi, et les suivis déjà notifiés ne sont plus sélectionnés. Si l'email échoue, `notified_at` reste vide et l'alerte sera retentée. En plus, `dedup` empêche d'ajouter deux fois le job d'un même suivi dans la file.

**Pourquoi revérifier le suivi dans `SendReleaseAlert` ?** Entre l'ajout du job et son exécution, l'utilisateur peut avoir arrêté de suivre le film, ou la synchronisation a pu repousser la date de sortie.

**Pourquoi 8h ?** Après l'import de 1h et la synchronisation de 3h, les dates de sortie sont à jour. Et les emails n'arrivent pas en pleine nuit.
