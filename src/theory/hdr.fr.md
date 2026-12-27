## Ce que c'est

Le **HDR** (High Dynamic Range) est une image où l'écart entre la partie la plus sombre et la plus lumineuse est bien plus grand. Le soleil, une explosion ou une enseigne au néon peuvent vraiment être plus lumineux qu'un mur blanc, au lieu que tout ce qui est clair finisse dans le même blanc. L'image ordinaire à laquelle nous sommes habitués s'appelle **SDR** (Standard Dynamic Range).

Le HDR n'est pas qu'un réglage du jeu. Toute la chaîne doit le gérer : le jeu, le système d'exploitation, le câble et surtout **l'écran**. Si l'écran n'est pas assez bon, le HDR peut être moins beau que son absence.

## Comment ça marche

### Nits

La luminosité d'un écran se mesure en **nits** (candelas par mètre carré). Un moniteur ordinaire atteint en général 250 à 400 nits, et les zones les plus lumineuses d'un bon écran HDR 1000 et plus. Le monde réel va bien plus loin : un nuage au soleil a environ 10 000 nits, et le soleil plus d'un milliard.

Le SDR ne dit pas combien de nits une chose doit avoir. Il envoie seulement un nombre de 0 à 255, où 255 veut dire « aussi blanc que l'écran peut le faire ». Le HDR utilise en général une courbe appelée **PQ**, où chaque nombre correspond à un nombre exact de nits, jusqu'à 10 000.

### Tone mapping

En interne, un jeu calcule la lumière avec d'énormes différences, même quand le HDR est désactivé. Avant de montrer l'image, il doit la comprimer dans ce que l'écran peut faire, et cela s'appelle le **tone mapping**.

En SDR, il y a très peu de place, tout ce qui est clair est donc entassé près du blanc. Dans la démo, tu perds la forme des nuages autour du soleil, et les enseignes au néon pâlissent, car chaque couleur est déjà proche de son maximum. En HDR, il y a plus de place en haut, le jeu n'a donc à comprimer que les zones les plus lumineuses.

Moins ton écran en est capable, plus la compression doit commencer tôt. C'est pourquoi les jeux demandent la **luminosité maximale** de ton écran. Si tu entres trop, les zones les plus lumineuses deviennent une tache blanche unie. Si tu entres trop peu, tu gaspilles ce que tu as payé.

### Blanc papier

Le **blanc papier** (paper white) est la luminosité d'une surface blanche ordinaire, comme une feuille de papier, et en général aussi de l'interface. Environ 200 nits conviennent à la plupart des pièces. S'il est trop élevé, les menus éblouissent et le soleil ne s'en distingue plus. Dans certains jeux, ce curseur ne change que l'interface, comme dans notre démo, et dans d'autres il éclaircit toute l'image.

### Plus de couleurs et plus de paliers

Le HDR s'accompagne en général de deux autres choses :

- **Une palette de couleurs plus large.** Le rouge, le vert et le bleu peuvent être plus saturés que les couleurs ordinaires (sRGB).
- **10 bits par couleur** au lieu de 8, donc 1024 paliers au lieu de 256. Sans cela, tu verrais des bandes dans le ciel, car le même nombre de paliers devrait couvrir une plage bien plus large.

Tu ne peux voir ni l'un ni l'autre dans notre démo, car elle montre une image ordinaire.

### HDR10, HDR10+ et Dolby Vision

Ce sont les formats dans lesquels l'image est envoyée. Le **HDR10** est la base, et presque tout le gère. Le **HDR10+** et le **Dolby Vision** envoient aussi des données sur chaque scène, l'écran peut donc mieux s'adapter.

### Pourquoi le HDR est parfois laid

Les moniteurs bon marché affichent souvent « HDR » seulement parce qu'ils acceptent le signal. Le label **DisplayHDR 400** n'exige pas que le rétroéclairage soit divisé en zones : quand le soleil doit briller, tout l'écran s'éclaircit et le noir devient gris. Pour un vrai HDR, il faut un écran **OLED**, où chaque pixel s'éclaire tout seul, ou un écran avec beaucoup de zones de rétroéclairage (**Mini LED**).

### À propos de cette démo

Une image web ordinaire ne peut pas montrer du vrai HDR sur un écran SDR, il s'agit donc d'une **simulation**. Le blanc de ton écran représente ici 2000 nits, tout est donc plus sombre qu'en réalité, et le blanc du SDR paraît gris clair. Les rapports entre les options sont calculés comme dans un jeu. Active la carte de luminance pour voir combien de nits a chaque zone.

## Coût en performances

Très faible. Le jeu calcule déjà la lumière sur une grande plage, seule la dernière étape change donc. L'image finale peut prendre un peu plus de mémoire. La différence est en général trop petite pour être remarquée.

Ce qui **convertit** un jeu SDR en HDR peut coûter un peu plus, surtout avec de l'IA, comme RTX HDR. L'Auto HDR de Windows est moins cher.

## Quand l'utiliser

- **Si tu as un écran OLED, un Mini LED ou une télé avec un bon HDR**, active-le. C'est l'une des plus grandes améliorations de l'image qui ne coûtent presque rien en performances.
- **Si ton moniteur affiche seulement « HDR » ou DisplayHDR 400**, compare les deux. Le SDR y est souvent plus beau.
- **Active d'abord le HDR dans Windows**, puis dans le jeu. Beaucoup de jeux ne proposent pas l'option sinon.
- **Fais le calibrage.** Windows a l'application gratuite Windows HDR Calibration, et beaucoup de jeux ont leur propre écran. Entre la vraie luminosité maximale de ton écran.
- **Si l'image est pâle et grise**, le HDR n'est sans doute activé qu'à un seul endroit, par exemple dans Windows mais pas dans le jeu.
- **Dans les jeux compétitifs**, beaucoup le laissent désactivé, car ils veulent une image toujours identique et des zones sombres faciles à lire.
