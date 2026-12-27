## Ce que c'est

Ce réglage décide comment le jeu partage l'écran avec tout le reste de ton ordinateur. Presque tous les jeux PC proposent les trois mêmes options :

- **Fenêtré.** Le jeu est une fenêtre ordinaire avec une barre de titre. Tu peux la déplacer, et le bureau reste visible autour.
- **Sans bordure** (aussi **Fenêtré sans bordure** ou **Plein écran fenêtré**). C'est toujours une fenêtre, mais sans cadre et exactement aussi grande que l'écran. Elle ressemble au plein écran.
- **Plein écran** (aussi **Plein écran exclusif**). Le jeu prend tout le moniteur, et Windows s'écarte.

Les deux dernières sont identiques sur une capture d'écran. Tu ne vois la différence qu'en appuyant sur **Alt + Tab**, quand un message arrive, ou dans un jeu où chaque milliseconde compte. Les consoles n'ont pas ce réglage, car le jeu y a toujours tout l'écran.

## Comment ça marche

### Qui envoie l'image au moniteur

En général, Windows ne laisse pas les programmes dessiner directement à l'écran. Chaque fenêtre dessine sa propre image, et une partie de Windows appelée le **compositeur** (Desktop Window Manager, DWM) les assemble en une seule, avec la barre des tâches, les ombres et les notifications, puis l'envoie au moniteur.

- **Fenêtré :** le jeu passe par le compositeur comme n'importe quelle fenêtre. L'image finie attend le prochain assemblage de Windows, ce qui peut ajouter jusqu'à un rafraîchissement environ de retard. Sur un moniteur 60 Hz, cela fait jusqu'à 16,7 ms, et à 144 Hz jusqu'à 7 ms.
- **Plein écran exclusif :** le compositeur est laissé de côté. L'image du jeu va droit au moniteur, c'est donc le chemin le plus court.
- **Sans bordure :** il passait autrefois aussi par le compositeur. Depuis Windows 10, quand rien n'est par-dessus le jeu, Windows peut laisser passer ses images directement (cela s'appelle **independent flip**). Dès que quelque chose couvre le jeu, comme un message ou une autre fenêtre, on revient au chemin ordinaire.

### Pourquoi Alt + Tab est lent en plein écran

En mode exclusif, le jeu peut aussi changer la **résolution** et la fréquence du moniteur. Quand tu quittes le jeu, tout cela doit revenir aux valeurs du bureau, et le moniteur a besoin d'un instant pour s'adapter. C'est l'écran noir que tu vois dans la démo. Beaucoup de jeux se mettent aussi en pause, et les anciens pouvaient même planter à ce moment.

Avec les deux autres modes, rien ne change de main. Une autre fenêtre passe simplement devant, et le jeu continue de tourner derrière.

### Ce qui arrive à la résolution

- **Fenêtré :** la résolution est la même que la taille de la fenêtre. Une résolution plus basse donne une fenêtre plus petite, pas une image plus floue.
- **Plein écran :** le moniteur ou la carte graphique étire la résolution plus basse sur tout l'écran.
- **Sans bordure :** la fenêtre est toujours aussi grande que l'écran. Certains jeux dessinent en résolution plus basse et étirent l'image eux-mêmes, d'autres imposent la résolution du bureau et proposent à la place une échelle de rendu ou l'upscaling.

### Aujourd'hui, la limite est floue

Les jeux qui utilisent **DirectX 12** n'ont plus du tout l'ancien mode exclusif : leur « Plein écran » est en fait une fenêtre sans bordure avec le chemin direct. Windows fait aussi quelque chose de semblable avec beaucoup de jeux plus anciens grâce aux **optimisations plein écran**. C'est pourquoi le « Plein écran » d'un jeu récent réagit souvent aussitôt à Alt + Tab, sans écran noir.

Le bouton en bas des options, qui affiche cette démo sur tout ton écran, fonctionne de la même façon. Les navigateurs ne peuvent pas prendre le contrôle du moniteur, ils ouvrent donc une fenêtre sans bordure.

## Coût en performances

Le nombre d'images par seconde est presque le même dans les trois modes. Sans bordure et Fenêtré consomment un peu plus de mémoire vidéo et d'énergie, car le bureau est toujours dessiné, mais sur un ordinateur ordinaire, la différence est d'environ un pour cent ou moins.

La vraie différence est la **latence**, et elle est la plus grande en mode fenêtré : jusqu'à un rafraîchissement environ. Windows 11 a une option appelée **Optimisations pour les jeux en mode fenêtré** qui donne aussi le chemin direct aux jeux fenêtrés, et la différence disparaît alors presque.

Encore une chose à surveiller : si tu as deux moniteurs de fréquences différentes, une vidéo sur le second peut parfois faire saccader le jeu quand il n'est pas en plein écran. C'était fréquent dans les anciennes versions de Windows et c'est rare aujourd'hui.

## Quand l'utiliser

- **Sans bordure** est le meilleur choix pour la plupart des gens : cela ressemble au plein écran, Alt + Tab est instantané, et sur les versions récentes de Windows, c'est à peu près aussi rapide.
- **Plein écran** pour les jeux compétitifs, pour les jeux anciens (DirectX 9 et 11), et quand tu veux baisser la résolution en gardant l'image sur tout l'écran.
- **Fenêtré** quand tu veux voir autre chose en même temps, comme un guide ou une discussion, ou quand un jeu refuse de démarrer en plein écran.
- **Si le jeu saccade ou réagit lentement** sans bordure, essaie d'abord le plein écran. Cela ne coûte rien, et tu peux revenir aussitôt.
- **Si G-Sync ou FreeSync ne marche pas**, vérifie qu'il est aussi activé pour les jeux fenêtrés, ou utilise le plein écran.
- **Alt + Entrée** passe de la fenêtre au plein écran dans beaucoup de jeux, même quand tu n'arrives pas au menu.
