# Étape 2 : savoir si un film a changé

> Extraits de ma conversation avec Claude Code du 14 décembre 2026. Les messages sont recopiés tels quels, `[…]` marque les coupures.

**Moi :** je bloque, je veux pas sauvegarder le film si rien a changé chez tmdb mais je sais pas comment savoir

**IA :**

**L'idée**
Lucid garde en mémoire les valeurs lues en base. Quand tu modifies le modèle, il compare.

1. `movie.merge(attributs)` applique les nouvelles valeurs sans enregistrer ;
2. `movie.$dirty` contient seulement les colonnes dont la valeur a changé ;
3. si `$dirty` est vide, pas besoin d'appeler `save()`.

Les clés de `$dirty` te donnent directement la liste des colonnes modifiées à renvoyer.

[…]

**Moi :** et pour pas réécrire la conversion du seeder ?

**IA :**

Sors-la dans une fonction du service, que le seeder et la mise à jour appellent tous les deux. Si tu ajoutes une colonne plus tard, tu ne la modifies qu'à un endroit.

**Moi :** c'est bon ça marche, 44 films sur 99 ont changé

**IA :**

C'est cohérent : les 55 autres étaient identiques chez TMDB, donc ils n'ont pas été réécrits et leur `updated_at` n'a pas bougé.
