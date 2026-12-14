# Étape 3 : les jobs de synchronisation

> Extraits de ma conversation avec Claude Code du 14 décembre 2026. Les messages sont recopiés tels quels, `[…]` marque les coupures.

**Moi :** j'ai fait update_movie et update_all_movies, j'ai dispatch dans le repl mais queue_jobs est vide, c'est normal ?

**IA :**

Oui, si ton worker tournait déjà. Il récupère le job dès qu'il arrive, le traite, puis le supprime de la file. Pour le voir attendre dans `queue_jobs`, arrête le worker avant le `dispatch` : le job reste là jusqu'à ce que tu le relances.

**Moi :** et dans movies il y a qu'un seul film avec un nouveau updated_at

**IA :**

C'est cohérent avec ton étape 2 : tu n'écris en base que si TMDB a changé quelque chose. Tous les films avaient été mis à jour peu avant, et depuis, un seul avait bougé chez TMDB.

[…]

**Moi :** tu peux tester les cas d'erreur ?

**IA :**

**Ce que j'ai vérifié**

| Cas                        | Résultat                                                                    |
| -------------------------- | --------------------------------------------------------------------------- |
| Film absent de la base     | terminé sans erreur                                                         |
| Film inconnu de TMDB (404) | avertissement dans les logs, pas de nouvelle tentative                      |
| TMDB en panne (simulé)     | 3 nouvelles tentatives de plus en plus espacées, puis l'échec dans les logs |
