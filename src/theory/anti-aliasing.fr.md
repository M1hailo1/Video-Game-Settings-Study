## Ce que c'est

Un écran est une grille de pixels carrés, et chaque pixel ne peut montrer qu'une seule couleur. Quand le bord d'un objet traverse cette grille en diagonale, chaque pixel sur son passage doit choisir : est-ce l'objet ou le fond ? Le résultat est un escalier de marches dures au lieu d'une ligne propre. Ces marches s'appellent des **crénelures** (jaggies), et l'effet le **crénelage** (aliasing).

Le crénelage est pire en mouvement. Quand un objet ou la caméra bouge, les marches sautent d'un pixel à l'autre : les bords semblent grouiller et les objets fins (câbles, clôtures, herbe, rambardes au loin) scintillent ou se cassent en tirets. Dans beaucoup de jeux, ce scintillement dérange plus que les marches elles-mêmes.

L'**anticrénelage** (anti-aliasing, AA) est le nom de toutes les techniques qui cachent ces marches. Les jeux en proposent en général plusieurs, sous des noms courts comme FXAA, SMAA, MSAA ou TAA.

## Comment ça marche

La racine du problème est qu'un pixel n'est testé qu'en **un seul point**, son centre. Ce qui couvre ce point décide de la couleur du pixel entier. Toutes les méthodes d'anticrénelage testent plus de points par pixel, ou devinent ce que plus de points auraient montré.

Le **supersampling (SSAA)** est la méthode la plus simple et la meilleure : dessiner toute l'image dans une résolution plus élevée (par exemple 4 fois plus de pixels) et en faire la moyenne. Chaque pixel reçoit plusieurs échantillons, les bords deviennent donc des dégradés lisses. C'est aussi la plus chère, c'est pourquoi elle survit surtout sous la forme d'une échelle de rendu au-dessus de 100 % (voir la page Résolution).

Le **MSAA (Multisample AA)** est un raccourci malin que les cartes graphiques font dans leur matériel. Il vérifie 2, 4 ou 8 points par pixel pour savoir _quelle part_ du pixel un triangle couvre, mais ne calcule la lumière qu'une fois par pixel. Il ne fait donc du travail en plus qu'au bord des objets. Ses points faibles : il ne peut pas lisser les bords qui viennent de l'intérieur d'une texture (comme le grillage de la démo, une image plate avec des trous découpés), et il n'aide pas contre les reflets brillants qui scintillent. Il s'entend mal aussi avec le _rendu différé_ (deferred rendering), une technique utilisée par la plupart des jeux modernes, et disparaît donc des nouveaux jeux.

Le **FXAA (Fast Approximate AA)** travaille au contraire sur l'image finie. Il cherche les endroits où la luminosité change brusquement et floute le long de ceux-ci. Il est extrêmement bon marché et marche sur tout, même le grillage, mais il ne distingue pas un bord crénelé d'un détail fin : il adoucit donc aussi le texte et les textures.

Le **SMAA (Subpixel Morphological AA)** travaille aussi sur l'image finie, mais il est plus intelligent : il reconnaît la forme des marches (en L, en Z et en U) et ne mélange que là où il y a un vrai bord. Il donne un résultat plus propre que le FXAA avec moins de flou, pour un coût un peu plus élevé.

Le **TAA (Temporal AA)** répartit les échantillons dans le **temps**. À chaque image, la caméra se décale d'une minuscule fraction de pixel (cela s'appelle le _jitter_), chaque image teste donc un autre point dans chaque pixel. La nouvelle image est mélangée au résultat précédent, et après quelques images chaque pixel a fait la moyenne de nombreux échantillons, presque comme avec le supersampling, mais presque sans coût. La difficulté est le mouvement : quand quelque chose bouge, les anciennes images le montrent ailleurs. Les jeux utilisent des _vecteurs de mouvement_ (la distance parcourue par chaque pixel) pour suivre les objets, et jettent les anciennes couleurs qui ne conviennent plus. Quand cela échoue, on obtient du **ghosting** (de pâles traînées derrière ce qui bouge) et une image plus douce dans l'ensemble. Le TAA de la démo n'a pas de vecteurs de mouvement, il étale donc le moulin en rotation plus qu'un jeu ne le ferait.

Le TAA est la base des **upscalers** modernes (DLSS, FSR, XeSS) : ils utilisent le même historique décalé pour reconstruire une image nette à partir d'une plus petite. Dans beaucoup de nouveaux jeux, l'upscaler _est_ le réglage d'anticrénelage. Ils ont leur propre page.

## Coût en performances

| Méthode      | Coût                            | Qualité                                              |
| ------------ | ------------------------------- | ---------------------------------------------------- |
| Désactivé    | aucun                           | bords crénelés qui scintillent                       |
| FXAA         | très faible                     | bords lisses, mais toute l'image s'adoucit           |
| SMAA         | faible                          | bords propres, peu de flou, pas d'aide en mouvement  |
| TAA          | faible                          | très lisse, même en mouvement ; doux, ghosting       |
| MSAA 2x-8x   | moyen à élevé                   | bords d'objets nets et propres ; ignore les textures |
| SSAA / 200 % | très élevé (4× plus de travail) | la meilleure, lisse tout                             |

Le coût du MSAA grandit avec le nombre d'échantillons et la résolution de l'écran, car la carte graphique doit garder chaque échantillon : 8x veut dire huit fois plus de mémoire pour l'image. FXAA, SMAA et TAA coûtent à peu près autant à tous les réglages, une fraction de milliseconde sur une carte moderne. Regarde le temps par image dans la démo en changeant de méthode (avec le Zoom des pixels désactivé, pour voir le vrai coût).

## Quand l'utiliser

- **Prends le TAA** (ou l'upscaler du jeu : DLSS, FSR ou XeSS) dans la plupart des jeux modernes. Ils sont souvent construits autour : les cheveux, la végétation et certains effets de lumière sont conçus pour être lissés par le TAA et paraissent cassés sans lui. Si l'image est trop douce, cherche un curseur **Netteté**.
- **Prends le MSAA 4x** dans les jeux anciens ou simples (et beaucoup de jeux de course et de VR) qui le proposent, si ta carte graphique le supporte. C'est l'option la plus nette.
- **Prends le SMAA** si le flou et le ghosting du TAA te déplaisent, par exemple dans les jeux de tir compétitifs rapides. Le **FXAA** est le dernier recours pour le matériel modeste.
- **Désactive-le** seulement sur des écrans à très haute résolution (4K sur un petit moniteur), où les pixels sont si petits que les marches se voient à peine, ou quand il te faut chaque FPS.
- **N'empile pas les méthodes** sans raison : du FXAA par-dessus le TAA ne fait qu'ajouter du flou.
