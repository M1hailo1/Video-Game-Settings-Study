## Ce que c'est

Regarde le coin d'une pièce, ou l'espace sous une armoire. Il y fait un peu plus sombre, même quand aucune lampe n'y projette d'ombre. La lumière vient de partout, renvoyée par les murs, le sol et le plafond, mais il en arrive moins dans les endroits étroits.

L'**occlusion ambiante** (ambient occlusion, AO) ajoute cet assombrissement aux jeux : dans les coins, dans les creux et là où un objet en touche un autre. Sans elle, les meubles semblent flotter un peu au-dessus du sol.

Ce n'est pas la même chose que les **ombres**. Une ombre a une cause claire, comme le soleil ou une lampe, et une forme. L'occlusion ambiante est douce, n'a pas de direction et existe même par temps couvert.

## Comment ça marche

Calculer comment la lumière rebondit vraiment dans une pièce est très lent. C'est pourquoi les jeux prennent en général un seul nombre pour toute cette lumière et la répartissent également partout. Cela s'appelle la **lumière ambiante**, et c'est la raison pour laquelle les coins paraissent plats. L'AO estime alors à quel point chaque endroit est enfermé, et retire une partie de cette lumière.

La plupart des jeux le font en **espace écran** (screen space) : ils n'utilisent que l'image déjà dessinée. Pour chaque pixel, la carte graphique connaît la **profondeur**, c'est-à-dire sa distance à la caméra. Avec la profondeur des pixels voisins, elle peut savoir si quelque chose s'élève autour de ce point et bloque la lumière.

### Les méthodes

- **SSAO** (screen space ambient occlusion) s'est fait connaître avec _Crysis_ en 2007. Elle prend des points au hasard autour de chaque pixel et compte combien sont derrière quelque chose. Elle est simple, mais laisse facilement des halos sombres autour des objets, même sur un mur loin derrière eux.
- **HBAO** (horizon-based) part de chaque pixel dans plusieurs directions et cherche l'**horizon** : à quel point les alentours s'élèvent. Plus l'horizon est haut, moins il entre de lumière. La **HBAO+** de NVIDIA est une version plus rapide et améliorée.
- **GTAO** (ground truth) trouve l'horizon des deux côtés, puis calcule exactement combien de lumière passe entre les deux. Elle tient son nom du fait qu'elle cherche à égaler le résultat correct, calculé lentement avec des rayons. Beaucoup de jeux récents l'utilisent.

Il existe aussi une AO en **ray tracing** (RTAO), qui envoie de vrais rayons dans la scène. Elle voit aussi les objets qui ne sont pas dans l'image, mais coûte bien plus cher.

### Bruit et flou

Pour un résultat parfait, chaque pixel demanderait des centaines de lectures de profondeur. Les jeux en font entre 8 et 32, dans une direction un peu différente pour chaque pixel. C'est pourquoi l'image brute est pleine de grain. Elle est ensuite **floutée**, mais seulement entre pixels d'une même surface, pour que les bords restent nets. Désactive le flou dans la démo avec « Occlusion seule », et tu verras ce qu'il y a dessous.

### Rayon et intensité

Le **rayon** décide jusqu'où les obstacles comptent. Un petit n'assombrit que les creux étroits, un grand assombrit la moitié de la pièce. Si l'**intensité** est elle aussi trop forte, tout paraît sale, comme repassé au fusain. Les jeux plus anciens en abusaient souvent.

### Ce qu'elle ne voit pas

Une méthode en espace écran ne connaît que ce qui est dans l'image. Quand un objet quitte le bord de l'écran, son assombrissement disparaît avec lui. Il en va de même pour tout ce qui est caché derrière autre chose. Bouge la caméra pour qu'une caisse soit à moitié hors de l'image et observe le sol à côté.

Dans les meilleurs jeux, et dans notre démo, l'AO ne réduit que la lumière ambiante. Regarde la tache de soleil au sol : elle reste aussi claire. Certains jeux assombrissent simplement toute l'image finie, même les endroits ensoleillés ont donc des bords sales.

## Coût en performances

Faible à moyen. Le coût dépend du nombre de pixels et de lectures de profondeur, pas de la complexité de la scène, il grandit donc avec la résolution. En 4K, il y a quatre fois plus de pixels qu'en 1080p.

C'est pourquoi beaucoup de jeux la calculent en **demi-résolution**, soit quatre fois moins de pixels, puis l'étirent. La différence se voit surtout sur les objets fins. Elle utilise peu de mémoire vidéo, juste quelques images de la taille de l'écran. L'AO en ray tracing est bien plus chère.

## Quand l'utiliser

- **Laisse-la activée.** Pour ce qu'elle coûte, elle rend la scène nettement plus réelle.
- **Si tu peux choisir la méthode**, GTAO ou HBAO+ sont en général meilleures que la simple SSAO.
- **S'il te faut plus de FPS**, baisse d'abord sa qualité. Ne la désactive qu'à la fin, après les ombres, les reflets et le brouillard volumétrique.
- **Dans les jeux compétitifs**, beaucoup la désactivent, pour quelques FPS et pour mieux voir dans les coins sombres.
- **Si tu vois des halos sombres** autour des personnages ou de l'herbe, essaie une autre méthode. Si le jeu n'en propose pas, un niveau plus bas peut parfois paraître plus propre.
- **Avec l'illumination globale en ray tracing**, elle ne fait souvent rien ou ne peut pas être choisie, car l'obscurité des coins y est déjà calculée.
