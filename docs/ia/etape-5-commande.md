# Étape 5 : la commande movies:sync

> Extraits de ma conversation avec Claude Code du 14 décembre 2026. Les messages sont recopiés tels quels, `[…]` marque les coupures.

**Moi :** etape 5

**IA :**

**La commande**
`commands/movies_sync.ts` réutilise `updateFromTmdb` et les jobs de l'étape 3.

| Commande                          | Effet                                            |
| --------------------------------- | ------------------------------------------------ |
| `node ace movies:sync 42`         | met à jour le film 42 et affiche les changements |
| `node ace movies:sync 42 --queue` | ajoute un job `UpdateMovie` dans la file         |
| `node ace movies:sync --all`      | ajoute le job `UpdateAllMovies` dans la file     |

**Ce que j'ai vérifié**

| Cas                              | Résultat                                                 |
| -------------------------------- | -------------------------------------------------------- |
| Titre, synopsis et date modifiés | 3 lignes dans le tableau, synopsis coupé à 50 caractères |
| Même commande relancée           | « déjà à jour »                                          |
| Sans argument ou id inconnu      | erreur claire, code de sortie 1                          |
| `--queue` et `--all`             | jobs ajoutés puis traités par le worker                  |

[…]

**Moi :** pourquoi --all affiche pas de tableau ?

**IA :**

Avec `--all`, la commande ne fait que déposer un job dans la file et se termine. Les mises à jour sont faites ensuite par le worker, dans un autre process : la commande n'a donc aucun résultat à afficher.
