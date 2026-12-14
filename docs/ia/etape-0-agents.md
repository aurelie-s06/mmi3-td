# Étape 0 : le fichier AGENTS.md

> Extraits de ma conversation avec Claude Code du 14 décembre 2026. Les messages sont recopiés tels quels, `[…]` marque les coupures.

**Moi :** fait moi un AGENTS.md pour le projet

**IA :**

**Ce que je propose**

| Partie            | Contenu                                                                                             |
| ----------------- | --------------------------------------------------------------------------------------------------- |
| Stack             | AdonisJS 7, Inertia + React, SQLite, `@adonisjs/queue`                                              |
| Organisation      | logique dans `app/services/`, contrôleurs courts, données envoyées par les transformers             |
| Commandes         | `npm run dev`, `node ace migration:run`, `node ace db:seed`                                         |
| Contraintes du TP | tâches de fond via la file, dates en Europe/Paris, mails via MailDev en local                       |
| Interdits         | afficher ou commiter le `.env`, modifier une migration jouée ou un fichier généré, écrire le README |

Pour que Claude Code le lise, `CLAUDE.md` contient seulement `@AGENTS.md`. Les consignes restent dans un seul fichier.

**Moi :** ajoute que les commits sont courts en français style feat: fix: et qu'on fait une étape à la fois, tu me demandes si tu sais pas

**IA :**

C'est ajouté dans les conventions :

- commits courts de style conventionnel, en français (`feat:`, `fix:`, `docs:`, `style:`) ;
- une étape du TP à la fois, et une question en cas de doute plutôt qu'une supposition.

[…]

**Moi :** ok j'ai fait le seed, j'ai 99 films c'est normal ?

**IA :**

Oui. Le seeder lit 5 pages de films populaires, soit 100 films au maximum. Un film qui apparaît sur deux pages n'est enregistré qu'une fois, d'où 99.
