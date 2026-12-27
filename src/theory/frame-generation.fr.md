## Ce que c'est

La **génération d'images** (frame generation) ajoute des images inventées entre celles que le jeu a vraiment dessinées. Le jeu dessine 60 images par seconde, la carte graphique en ajoute une entre chaque paire, et l'écran en montre 120. Le mouvement paraît plus fluide, mais le jeu lui-même ne tourne pas plus vite.

Dans le menu, tu la trouveras sous le nom de **DLSS Frame Generation** (NVIDIA), **FSR Frame Generation** (AMD) ou **XeSS Frame Generation** (Intel). Il y a parfois à côté un multiplicateur :

| Multiplicateur | Images générées entre deux vraies | À partir de 60 vrais FPS | Part d'images inventées |
| -------------- | --------------------------------- | ------------------------ | ----------------------- |
| 2x             | 1                                 | 120                      | 50 %                    |
| 3x             | 2                                 | 180                      | 67 %                    |
| 4x             | 3                                 | 240                      | 75 %                    |

## Comment ça marche

### Deux images et le chemin entre elles

Si la carte se contentait de mélanger deux images, tu verrais tout en double, à moitié transparent. Elle doit donc savoir **où chaque chose allait** :

1. **Le jeu dessine deux vraies images.** Avec chacune, il fournit aussi des **vecteurs de mouvement** : de combien chaque pixel s'est déplacé depuis l'image précédente. L'upscaling utilise les mêmes données.
2. **Les vecteurs sont ramenés au milieu.** Si un poteau s'est déplacé de 20 pixels, il doit être au dixième dans l'image située à mi-chemin.
3. **Les couleurs sont prises dans les deux images.** Chaque pixel suit son vecteur en arrière vers l'ancienne et en avant vers la nouvelle, et les deux couleurs sont mélangées.
4. **Les trous sont comblés.** Quand la voiture s'éloigne, elle découvre un morceau de route qui n'est visible que dans l'une des deux images. Aux bords de l'écran, certaines choses manquent aussi dans l'une d'elles. Là, la carte doit deviner.

### Où cela se passe mal

Mets la démo en pause et parcours les images une par une. Les erreurs sont toujours aux mêmes endroits :

- **Les roues.** Un vecteur est une ligne droite, et une roue tourne en rond. Si elle fait un demi-tour entre deux images, le chemin droit passe en plein milieu, et la roue se défait.
- **Les ombres.** Le vecteur dit comment bouge la **route**, pas l'ombre posée dessus. L'ombre de la voiture est donc entraînée en arrière avec l'asphalte et apparaît deux fois.
- **Les bords de ce qui bouge**, là où l'arrière-plan se découvre.
- **L'interface du jeu.** Si le compteur est déjà dans l'image, la carte croit qu'il est peint sur l'herbe derrière lui et l'entraîne avec elle. C'est pourquoi les bons jeux ajoutent l'interface **après** la génération.

Plus il y a de vraies images, moins tout bouge entre elles, et plus les erreurs sont petites. Compare 15 et 60 FPS dans la démo.

### Où intervient l'IA

DLSS ne se fie pas seulement aux vecteurs du jeu. Il compare aussi les deux images et y cherche le mouvement (_optical flow_), il peut donc suivre aussi les ombres et les reflets. Un **réseau de neurones** décide ensuite à quelles données faire confiance. FSR 3 utilise aussi l'optical flow, mais avec des règles écrites à la main, alors que les versions plus récentes de FSR et XeSS utilisent aussi un réseau.

### Pourquoi la réponse n'est pas plus rapide

Une image intermédiaire ne peut être créée que lorsque **les deux** vraies existent. La carte finit donc une nouvelle image, mais ne la montre pas tout de suite : viennent d'abord les images générées, et seulement ensuite la nouvelle. Regarde les lignes obliques de la démo : avec la génération, elles sont plus longues.

| 30 vrais FPS | Affiché | Retard dans la démo |
| ------------ | ------- | ------------------- |
| Désactivé    | 30 FPS  | 33 ms               |
| 2x           | 60 FPS  | 50 ms               |
| 4x           | 120 FPS | 58 ms               |
| 60 vrais FPS | 60 FPS  | 17 ms               |

Les images générées ne savent rien non plus de ta dernière action. Si tu freines, elles montrent encore l'ancienne trajectoire. C'est pourquoi 60 FPS générés ressemblent à 60, mais se ressentent comme 30 ou un peu moins bien.

Pour compenser une partie du retard, les jeux activent **NVIDIA Reflex**, **AMD Anti-Lag 2** ou **Intel XeLL** avec la génération d'images. Ils empêchent les images d'attendre dans une file, et marchent aussi sans elle.

### Dans le jeu ou dans le pilote

Il existe aussi une version qui marche dans tous les jeux, depuis le pilote ou un programme séparé : **AFMF** (AMD), **Smooth Motion** (NVIDIA) et **Lossless Scaling**. Elles ne reçoivent du jeu ni vecteurs de mouvement ni interface séparée. Elles n'ont que l'image finie et font donc plus d'erreurs. Si le jeu a sa propre option, utilise celle-là.

### À propos de cette démo

Les images de la démo sont vraiment générées sur ta carte graphique, à partir de deux images dessinées et de leurs vecteurs de mouvement. C'est **notre version simplifiée**, sans optical flow et sans IA, l'ombre et les roues sont donc moins belles qu'avec DLSS ou FSR. La vue _Erreurs_ dessine en plus la vraie image de cet instant et les compare, ce qu'un jeu ne peut pas faire.

Le retard est calculé, pas mesuré. La démo ignore aussi le temps que prend la génération elle-même.

## Coût en performances

Une image générée est bien moins chère qu'une vraie, mais pas gratuite. La carte passe quelques millisecondes ou moins sur chacune, et ce temps est pris au jeu. 60 FPS deviennent donc souvent environ 100 à 110 au lieu de 120, car le nombre de **vraies** images baisse un peu, à 50 ou 55. Le retard augmente aussi pour cette raison.

- **Si le processeur limite**, la génération d'images aide le plus : la carte a du temps libre, et le processeur ne participe pas aux images générées.
- **Si la carte graphique est déjà à 100 %**, le gain est plus petit. Active d'abord l'upscaling.
- Elle prend quelques centaines de mégaoctets de **mémoire vidéo**. Si la mémoire est déjà pleine, le jeu peut se mettre à saccader.

## Quand l'utiliser

- **Atteins d'abord au moins 60 vrais FPS**, avec l'upscaling ou des réglages plus bas. En dessous, les erreurs sont plus grandes et le retard est désagréable. La génération d'images rend plus fluide un jeu qui tourne bien, mais n'en sauve pas un lent.
- **Il te faut un écran rapide.** Sur un écran 60 Hz, il n'y a pas de place pour montrer les images en plus. 2x a du sens à partir de 120 Hz, et 4x à partir de 240 Hz.
- **Dans les jeux solo plus lents**, c'est une excellente option, surtout avec le ray tracing.
- **Dans les jeux compétitifs**, laisse-la désactivée. La réponse y compte plus que la fluidité.
- **À la manette**, le retard se remarque moins qu'à la souris.
- **Active Reflex ou Anti-Lag** si le jeu ne le fait pas tout seul.
- **Quand tu compares des FPS**, vérifie si les images générées sont comptées. 120 FPS avec génération ne valent pas 120 vrais FPS.
