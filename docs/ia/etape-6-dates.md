# Étape 6 : date française ou date mondiale

> Extraits de ma conversation avec Claude Code du 14 décembre 2026. Les messages sont recopiés tels quels, `[…]` marque les coupures.s.

**Moi :** etape 6

**IA :**

**Ce que j'ai fait**

1. `upcoming()` dans le service TMDB lit une page des prochaines sorties en France ;
2. `importUpcoming()` parcourt 5 pages maximum et garde les films qui sortent aujourd'hui ou plus tard ;
3. le job `ImportUpcomingMovies` et la commande `movies:upcoming` lancent l'import ;
4. l'import est planifié chaque nuit à 1h, avant la synchro de 3h.

**Le piège trouvé**
La liste des prochaines sorties donne la date **française**, mais le détail d'un film donne la date **mondiale**. Par exemple, « Tabloïd » sort le 6 janvier 2027 en France, mais le détail indiquait le 10 décembre 2026.

Sans correction, la synchro de 3h aurait remplacé les bonnes dates. `find()` demande donc aussi `release_dates` et garde la première sortie en salle en France.

**Ce que j'ai vérifié**

| Cas                          | Résultat                                          |
| ---------------------------- | ------------------------------------------------- |
| Premier import               | 43 ajoutés, 3 mis à jour, films à venir de 4 à 48 |
| Deuxième import juste après  | 0 ajouté, 0 mis à jour                            |
| Import puis synchro complète | dates françaises conservées                       |
| Seeder relancé               | toujours 142 films                                |

[…]

**Moi :** pourquoi 1h et pas 2h ?

**IA :**

Il faut passer avant la synchro de 3h. Et la nuit du passage à l'heure d'été, 2h du matin n'existe pas à Paris.
