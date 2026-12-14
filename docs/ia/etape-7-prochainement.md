# Étape 7 : la section « Prochainement au cinéma »

> Extraits de ma conversation avec Claude Code du 14 décembre 2026. Les messages sont recopiés tels quels, `[…]` marque les coupures.

**Moi :** etape 7

**IA :**

**Ce que j'ai fait**

1. `home_controller.ts` récupère les 6 prochaines sorties, de la plus proche à la plus lointaine, et limite la bannière aux films déjà sortis ;
2. `todayInParis()` dans le service donne la date du jour à Paris ;
3. le transformer envoie `releaseDateText`, la date en toutes lettres ;
4. `MovieRail` et `MovieCard` ont une option `upcoming` qui cache « Tout voir » et affiche la date.

**Ce que j'ai vérifié**

| Cas                                | Résultat                                  |
| ---------------------------------- | ----------------------------------------- |
| Ordre et dates                     | 6 films, du 15 au 16 décembre 2026        |
| Film à venir en tête de popularité | la bannière montre toujours un film sorti |
| Aucun film à venir                 | liste vide, le rail ne s'affiche pas      |

[…]

**Moi :** pourquoi tu formates la date côté serveur et pas dans react ?

**IA :**

Le navigateur utilise son propre fuseau horaire. Réglé ailleurs qu'en France, il pourrait afficher le jour d'avant. Côté serveur, la date est mise en forme une seule fois, en Europe/Paris.
