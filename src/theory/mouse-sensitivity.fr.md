## Ce que c'est

La sensibilité de la souris fixe de combien la caméra tourne quand tu bouges la souris. Un nombre plus élevé veut dire que le même mouvement de la main te tourne davantage.

Aucune valeur n'est la meilleure pour tout le monde. Une sensibilité basse facilite la visée précise, une élevée permet de se retourner plus vite.

## Comment ça marche

### De la main à la caméra

Une souris n'envoie pas des centimètres, elle envoie des **pas** (counts). Le **DPI** dit combien de pas elle envoie en parcourant un pouce, soit 2,54 cm. Une souris à 800 DPI envoie 800 pas.

Le jeu multiplie chaque pas par la sensibilité et tourne la caméra d'un petit angle. Dans la démo, cet angle est de 0,022 degré à la sensibilité 1. Beaucoup de jeux de tir utilisent le même nombre, mais pas tous.

### Pourquoi seul le produit compte

800 DPI avec une sensibilité de 1 te tournent autant que 400 DPI avec une sensibilité de 2. C'est pourquoi les joueurs comparent l'**eDPI**, c'est-à-dire le DPI multiplié par la sensibilité.

Il reste une différence de finesse. Avec un DPI plus élevé, la caméra tourne par plus petits pas. À partir de 800 DPI environ, on le remarque rarement en pratique.

### Des centimètres pour un tour complet

Une sensibilité de 2 dans un jeu n'est pas la même chose que 2 dans un autre, car chaque jeu utilise son propre angle par pas. La comparaison la plus juste est le **nombre de centimètres que la souris parcourt pour une rotation de 360 degrés** (cm/360).

Sur le tapis dans le coin de la démo, la ligne orange montre exactement cela. Si elle est plus longue que le tapis, un tour complet demande de soulever la souris et de la reposer de l'autre côté.

### Pourquoi c'est un compromis

Ta main a deux limites :

- **Elle n'est pas parfaitement stable.** Une erreur d'un demi-millimètre est presque invisible à 65 cm pour un tour complet, mais à 13 cm elle peut faire rater une petite cible.
- **Elle n'est pas infiniment rapide.** S'il faut 30 cm pour te retourner, cela prend du temps, et tu peux manquer de tapis.

Tant que tu ne prends pas la main, la démo vise toute seule, avec une main qui a exactement ces deux limites. Active la comparaison : les deux côtés reçoivent le même mouvement, mais la caméra tourne différemment.

### La sensibilité pendant le zoom

Le zoom agrandit l'image, la même rotation déplace donc une cible bien plus loin sur l'écran. Si la sensibilité ne change pas, tout paraît trop rapide.

C'est pourquoi les jeux ont une sensibilité séparée pour la visée. Quand tu choisis « Adaptée », la démo la baisse exactement autant que le zoom a agrandi le milieu de l'image. Le mouvement autour du réticule paraît alors aussi rapide avec et sans zoom.

## Comment les jeux l'appellent

- **Sensibilité de la souris**, **Sensibilité de la caméra** ou **Sensibilité de visée** est la sensibilité de base.
- **Sensibilité ADS**, **Sensibilité de la lunette** ou **Sensibilité du zoom** s'applique pendant que tu vises.
- **Sensibilité horizontale / verticale** sépare gauche-droite et haut-bas. La plupart des joueurs les gardent égales.
- **Raw Input** (ou _Entrée brute_) lit la souris directement, sans les réglages de Windows. Si le jeu l'a, active-la.

## Coût en performances

Aucun. Il importe seulement que le jeu soit fluide : quand les FPS chutent, la caméra traîne derrière ta main, et la sensibilité semble fausse.

## Quand l'utiliser

- **Commence au milieu.** Entre 25 et 50 cm pour un tour complet conviennent à la plupart des joueurs de jeux de tir.
- **Si tu dépasses sans cesse les cibles**, baisse la sensibilité. Si tu n'arrives pas à te retourner à temps, monte-la.
- **Change-la petit à petit**, d'environ dix pour cent, et laisse passer quelques jours. Ta main doit s'y habituer.
- **Quand tu passes à un nouveau jeu**, emporte les cm/360, pas le nombre du curseur.
- **Désactive l'accélération de la souris**, car avec elle le même mouvement ne donne pas toujours la même rotation.
