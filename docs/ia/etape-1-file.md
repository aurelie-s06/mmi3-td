# Étape 1 : un plan, puis un code plus simple

> Extraits de ma conversation avec Claude Code du 14 décembre 2026. Les messages sont recopiés tels quels, `[…]` marque les coupures.

**Moi :** etape suivante

**IA :**

**L'idée**
Une file est une liste de tâches stockée en base. Un process **ajoute** un job (« mets à jour le film 42 »), un autre le **récupère et l'exécute** plus tard.

| Process      | Commande                           | Rôle                                                                                                                              |
| ------------ | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Serveur HTTP | `npm run dev`                      | Répond au navigateur et ajoute des jobs. Il charge aussi `start/scheduler.ts`, donc **il enregistre les planifications** en base. |
| Worker       | `node ace queue:work --all-queues` | Lit la base et **exécute** les jobs, y compris ceux dont l'heure planifiée est arrivée.                                           |

Les deux ne se parlent pas directement : ils communiquent par `tmp/db.sqlite3`.

[…]

**Le piège** : sans option, le worker n'écoute que la file `default`. Les jobs sont dans la file `tmdb`, donc sans `--all-queues` ils resteraient en attente, sans aucune erreur.

**Moi :** c'est trop, fais plus simple. et c'est quoi le WAL que t'as mis ?

**IA :**

Le mode WAL change la façon dont SQLite écrit, pour mieux supporter le serveur et le worker en même temps. L'étape ne le demande pas : je l'enlève.

Version simplifiée :

- `config/queue.ts` : driver `database`, file `tmdb`, 5 jobs en parallèle, jobs cherchés dans `app/jobs/` ;
- une migration pour `queue_jobs` et `queue_schedules` ;
- `QUEUE_DRIVER` dans `start/env.ts` et `.env.example` ;
- `start/scheduler.ts` vide pour l'instant.

**Moi :** ok les tables sont là et le serveur et le worker tournent sans erreur
