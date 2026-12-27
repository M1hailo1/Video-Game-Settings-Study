## Ce que c'est

L'**upscaling** (mise à l'échelle) veut dire que le jeu dessine une image plus petite que ton écran, puis l'agrandit. Moins de pixels, c'est moins de travail pour la carte graphique et plus de FPS. L'astuce est dans l'agrandissement : au lieu de simplement étirer l'image, les upscalers modernes **reconstruisent** les détails qui manquent.

Dans le menu, tu le trouveras le plus souvent sous le nom de la technologie : **DLSS** (NVIDIA), **FSR** (AMD) ou **XeSS** (Intel). Au lieu d'une résolution, tu choisis un niveau de qualité :

| Niveau            | Part de la largeur et de la hauteur | Part des pixels | Dessiné pour un écran 1440p | Dessiné pour un écran 4K |
| ----------------- | ----------------------------------- | --------------- | --------------------------- | ------------------------ |
| Qualité           | 67 %                                | 44 %            | 1707 × 960                  | 2560 × 1440              |
| Équilibré         | 59 %                                | 35 %            | 1506 × 847                  | 2259 × 1271              |
| Performance       | 50 %                                | 25 %            | 1280 × 720                  | 1920 × 1080              |
| Ultra performance | 33 %                                | 11 %            | 853 × 480                   | 1280 × 720               |

Les nombres varient un peu d'une technologie à l'autre. Le texte et l'interface sont en général dessinés en pleine résolution, par-dessus l'image finie, ils restent donc nets.

## Comment ça marche

### Une seule image : FSR 1

La méthode intelligente la plus simple ne regarde que l'image actuelle. Pour chaque nouveau pixel, elle trouve la direction du bord qui y passe, puis fait la moyenne des pixels voisins **le long** de ce bord, et non en travers. C'est pourquoi les lignes obliques sont plus lisses que dans une image étirée. À la fin, elle accentue la netteté de l'ensemble.

Elle est rapide et marche sur n'importe quelle carte, mais elle a une limite : si un fil fin est tombé entre les pixels et n'a pas été dessiné, elle n'a aucun moyen de savoir qu'il existe. Regarde les rayons de la grande roue dans la démo.

### Beaucoup d'images : FSR 2, DLSS et XeSS

C'est de là que vient le grand saut de qualité. Les détails manquants sont cherchés dans les **images précédentes** :

1. **Décalage de la caméra** (jitter). À chaque image, la caméra est décalée d'une fraction de pixel. Tu ne le remarques pas, mais chaque image attrape des endroits un peu différents. Un fil qui n'a pas été dessiné dans cette image le sera dans une des suivantes.
2. **Vecteurs de mouvement.** Pour chaque pixel, le jeu dit de combien il s'est déplacé depuis la dernière image. L'upscaler sait ainsi où chercher le même morceau de la grande roue dans l'ancienne image. Dans la démo, tu peux les voir en couleurs.
3. **Rejet des vieux pixels.** Parfois, l'ancienne couleur n'est plus juste : quelque chose s'est écarté et a révélé ce qui était derrière, ou la lumière a changé. Ces pixels doivent être jetés, sinon ils laissent un **fantôme** derrière eux.
4. **Accumulation.** Ce qui reste est mélangé à la nouvelle image. Après une dizaine d'images, le résultat a plus de détails que chacune d'elles.

La troisième étape est la plus difficile. Si l'upscaler jette trop peu, des traînées apparaissent. S'il jette trop, les lignes fines scintillent et l'image redevient ce qui a vraiment été dessiné. Tourne vite la caméra dans la démo et tu verras l'image se défaire un instant.

### Où intervient l'IA

FSR 2 et FSR 3 décident quoi garder avec des règles écrites à la main. DLSS, XeSS et FSR 4 laissent cette décision à un **réseau de neurones** entraîné sur un nombre énorme d'images. Il devine mieux ce qu'il faut jeter, il y a donc moins de traînées et les lignes fines sont plus stables. Le réseau ne dessine pas le jeu à partir de son imagination. Il travaille avec les mêmes pixels, vecteurs de mouvement et anciennes images.

C'est pourquoi ils dépendent de la carte :

- **DLSS** ne marche que sur les cartes NVIDIA RTX.
- **FSR 1, 2 et 3** marchent sur presque n'importe quelle carte. **FSR 4** demande officiellement une Radeon récente.
- **XeSS** marche sur les cartes de tous les fabricants, mais utilise une meilleure version sur les Intel Arc.

### DLAA et AA natif

La même technologie peut fonctionner sans réduire la résolution. Elle n'apporte alors pas de FPS, mais sert d'excellent anticrénelage. NVIDIA l'appelle **DLAA**, et avec FSR elle s'appelle **Native AA**.

### Ce n'est pas la génération d'images

L'upscaling complète des **pixels** à l'intérieur d'une image, alors que la **génération d'images** insère des images entières entre les vraies. Ils sont souvent côte à côte dans le menu et partagent un nom (DLSS, FSR), mais ce sont deux réglages séparés. L'upscaling réduit aussi la latence, car les vraies images arrivent plus vite. La génération d'images, non.

### À propos de cette démo

L'option FSR 1 suit l'algorithme publié par AMD. L'option temporelle est **notre version simplifiée**, avec des règles écrites à la main : ce n'est donc ni DLSS ni FSR 2, et ceux-ci sont plus beaux, surtout en mouvement. Le principe est le même.

La scène est petite et les cartes rapides la sentent à peine. C'est pourquoi il y a une option **Jeu exigeant**, qui donne à chaque pixel dessiné du travail en plus. Il est ajusté à ta carte pour que l'image complète prenne environ 25 ms. Les différences entre les niveaux sont ensuite vraiment mesurées.

## Coût en performances

L'upscaling lui-même coûte quelque chose : en général environ une milliseconde ou moins sur une carte récente, et plus sur une ancienne ou en 4K. Ce qu'il économise est en général bien plus grand.

- **Si la carte graphique limite**, le niveau Qualité apporte souvent 30 à 50 % de FPS en plus, et Performance encore davantage. Le gain est le plus grand avec le ray tracing, où chaque pixel est très cher.
- **Si le processeur limite**, tu n'y gagneras presque rien. Il a la même quantité de travail à toutes les résolutions.
- Tu ne gagnes jamais autant que la part des pixels le laisse croire, car une partie du travail (les ombres, la géométrie, l'upscaler lui-même) ne dépend pas de la résolution.

Il prend en général quelques centaines de mégaoctets de mémoire ou moins, pour l'historique et le réseau. En revanche, l'image plus petite en libère un peu.

## Quand l'utiliser

- **Premier choix :** DLSS si tu as une carte RTX, FSR 4 si ta Radeon le gère, et sinon la version la plus récente de XeSS ou de FSR que le jeu propose. Garde FSR 1 pour la fin.
- **Sur un écran 1080p**, reste sur Qualité. Performance n'y dessine que 960 × 540, et c'est trop peu pour reconstruire.
- **Sur un écran 1440p**, Qualité est le choix sûr, et Équilibré s'il t'en faut plus.
- **Sur un écran 4K**, même Performance est beau, car il part du 1080p.
- **Si tu as déjà assez de FPS**, essaie DLAA ou Native AA à la place du TAA ordinaire.
- **Si l'image est douce**, ajoute un peu de netteté. Si tu vois des contours clairs autour des objets, il y en a trop.
- **Si tu vois des traînées** derrière ce qui bouge, monte d'un niveau ou essaie un autre upscaler.
- **Dans les jeux compétitifs**, plus de FPS et moins de latence sont utiles, mais vérifie que les adversaires au loin restent bien visibles.
