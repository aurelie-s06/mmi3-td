# Étape 4 : planifier la synchronisation

> Extraits de ma conversation avec Claude Code du 14 décembre 2026. Les messages sont recopiés tels quels, `[…]` marque les coupures.

**Moi :** etape 4

**IA :**

**Ce que j'ai fait**
Dans `start/scheduler.ts`, le job `UpdateAllMovies` est planifié avec l'expression `0 3 * * *`, le fuseau `Europe/Paris` et l'identifiant fixe `update-all-movies`.

| Process | Rôle                                                            |
| ------- | --------------------------------------------------------------- |
| Serveur | enregistre la planification dans `queue_schedules` au démarrage |
| Worker  | lance le job quand `next_run_at` est dépassé                    |

**Ce que j'ai vérifié**

| Cas                             | Résultat                                                        |
| ------------------------------- | --------------------------------------------------------------- |
| Serveur démarré deux fois       | une seule planification dans `queue:scheduler:list`             |
| `next_run_at` mis à `0` (copie) | job lancé tout de suite, `Run Count` de 0 à 1, reprogrammé à 3h |

[…]

**Moi :** pourquoi la liste affiche 02:00 et pas 03:00 ?

**IA :**

La liste affiche l'heure en UTC. En hiver, Paris est à UTC+1, donc 02:00 UTC correspond bien à 3h à Paris. Sans le fuseau, le job partirait à 3h UTC, soit 4h en hiver et 5h en été.
