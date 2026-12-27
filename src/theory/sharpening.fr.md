## Ce que c'est

Les jeux modernes paraissent souvent un peu doux. L'anticrénelage qui mélange plusieurs images (TAA) étale les détails fins, et l'upscaling dessine le jeu en résolution plus basse puis l'étire. La **netteté** (sharpening) essaie de ramener le piqué : les bords deviennent plus clairs, et le texte, les feuilles et les briques ressortent davantage.

Il est important de savoir ce qu'elle ne peut pas faire. Elle ne restaure pas les détails perdus. Elle ne fait qu'augmenter les différences entre pixels voisins, et ton œil lit cela comme une image plus nette. Si les lettres d'un panneau ont fondu en une tache grise, tu obtiendras une tache plus contrastée.

Dans le menu, elle s'appelle **Netteté** ou **Accentuation**, le plus souvent avec un curseur de 0 à 100. Tu peux aussi la croiser sous le nom de **FidelityFX CAS**, parmi les options de DLSS et FSR, ou dans le pilote de la carte graphique, où elle marche dans tous les jeux.

## Comment ça marche

C'est un effet de **post-traitement** qui compare chaque pixel à ses voisins. Si le pixel est plus clair qu'eux, il devient encore plus clair, et s'il est plus sombre, encore plus sombre. Là où tous les pixels sont pareils, rien ne se passe.

### Netteté simple

La recette classique porte un nom étrange, le **masque flou** (unsharp mask), car elle utilise une image floue pour en obtenir une plus nette :

1. Calculer une version légèrement floue : pour chaque pixel, la moyenne de lui-même et des 8 pixels autour.
2. La soustraire de l'original. Il reste exactement ce que le flou a détruit : les bords et les détails fins.
3. Rajouter cette différence à l'original, multipliée par l'**intensité**.

La vue « Changement seul » de la démo montre cette différence : le gris est là où rien ne change, et les pixels plus clairs et plus sombres sont ceux que la netteté modifie.

Le problème est qu'elle pousse les bords marqués aussi fort que les faibles, alors qu'ils n'en ont pas besoin. Des contours clairs et sombres apparaissent autour d'eux, les **halos** (ou _ringing_). Choisis « Simple » et « Élevé » et regarde les lettres sous la loupe.

### Netteté adaptative

**CAS** (Contrast Adaptive Sharpening), qu'AMD a publié en 2019 pour que tous puissent l'utiliser, vérifie d'abord à quel point la différence autour d'un pixel est déjà grande. Pour chaque pixel, il trouve le voisin le plus sombre et le plus clair et calcule combien de place il reste jusqu'au noir et au blanc :

- Avec un contraste faible, comme sur des briques ou du tissu, il y a beaucoup de place, il accentue donc fortement.
- Sur un bord marqué, comme des lettres noires sur du papier blanc, il n'y a presque pas de place, il y touche donc à peine.

Les détails faibles ressortent ainsi, et les bords restent sans halos. Dans la version de la démo, il ne demande que 5 lectures par pixel, moins que la netteté simple. Cette méthode ou une semblable est dans la plupart des jeux d'aujourd'hui.

## Coût en performances

Très faible. C'est une passe sur l'écran avec 5 à 9 lectures par pixel et pas de mémoire en plus notable. Sur n'importe quelle carte graphique récente, c'est une petite fraction de milliseconde.

C'est pourquoi la netteté est si populaire avec l'**upscaling** : dessiner à 67 % de la résolution dans chaque direction veut dire moins de la moitié des pixels, et la netteté rend une partie de l'impression de piqué presque gratuitement. Dans la démo, mets l'image source sur 67 % et compare avec 100 %.

Elle a aussi des effets secondaires. Elle accentue tout, y compris le bruit, le grain de film et les bords crénelés, une mauvaise image peut donc devenir encore plus agitée, surtout en mouvement.

## Quand l'utiliser

- **Avec l'upscaling ou le TAA**, active-la à une valeur faible ou moyenne. C'est pour cela qu'elle est faite.
- **En résolution native sans TAA**, tu n'en as en général pas besoin, l'image est déjà nette.
- **Surveille les halos.** Si tu vois des contours clairs autour d'objets sombres, ou si les feuilles et l'herbe scintillent quand tu marches, baisse-la.
- **N'accentue pas deux fois.** Si le jeu, l'upscaler et le pilote graphique accentuent tous l'image, le résultat est dur. N'en garde qu'un.
- **Dans les jeux compétitifs**, beaucoup la montent, car les ennemis au loin se détachent mieux du fond.
- **Avec le grain de film**, mieux vaut choisir l'un des deux, car la netteté renforce le bruit si elle passe après le grain.
