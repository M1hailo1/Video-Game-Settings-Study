## Ce que c'est

Même les yeux fermés, tu sais d'où vient un son : une porte à ta gauche, des pas derrière toi, un oiseau au-dessus. Tu n'as que deux oreilles, ton cerveau le déduit donc de petites différences entre ce qu'entend chacune, et de la façon dont ta tête et tes oreilles changent le son à son arrivée.

La **stéréo** ordinaire peut seulement rendre un son plus fort dans une oreille que dans l'autre. Cela suffit pour la gauche et la droite, mais un son devant toi et le même derrière toi finissent exactement pareils, et un son au-dessus reste au milieu. L'**audio spatial** copie ce que ta tête et tes oreilles font au son, si bien qu'avec un casque ordinaire il semble venir d'un vrai endroit autour de toi, y compris derrière, au-dessus et en dessous.

Le réglage a beaucoup de noms : **Audio spatial**, **Son 3D**, **HRTF**, **Binaural** ou **Mode casque**. Windows, les consoles et les casques ont aussi leurs versions, comme **Windows Sonic**, **Dolby Atmos for Headphones** et **DTS Headphone:X**.

## Comment tes oreilles situent un son

Ton cerveau utilise trois indices principaux :

1. **La différence de temps.** Un son à ta gauche atteint l'oreille gauche un peu plus tôt que la droite, de 0,7 milliseconde environ au maximum. Le cerveau le remarque surtout pour les sons graves.
2. **La différence de niveau.** Ta tête bloque une partie du son, l'oreille éloignée l'entend donc moins fort. Cette « ombre de la tête » agit surtout sur les sons aigus, car les graves contournent la tête.
3. **La forme de l'oreille.** Les plis de ton pavillon renvoient le son dans le conduit un peu différemment selon la direction, ce qui atténue certaines hautes fréquences et en renforce d'autres. Les deux premiers indices sont les mêmes pour tous les points d'un cône autour de la ligne entre tes oreilles (le **cône de confusion**), et c'est celui-ci qui distingue l'avant de l'arrière et le haut du bas.

C'est aussi pourquoi le son lui-même compte : les pas et les clics ont une large plage de fréquences et sont faciles à situer, alors qu'un bourdonnement grave et lisse est difficile. Essaie les différents sons de la démo.

## Comment ça marche

Tous ces indices ensemble s'appellent une **fonction de transfert liée à la tête** (head-related transfer function, **HRTF**) : la description de la façon dont un son venu d'une direction change en entrant dans chaque oreille. On la mesure dans une pièce silencieuse avec de minuscules micros dans les oreilles d'une personne ou d'une **tête artificielle**, comme celle de la démo, pendant qu'une enceinte joue un son de test depuis des centaines de directions autour.

Le jeu sait ensuite où est chaque son par rapport à ta tête. Pour chacun, il choisit les filtres mesurés pour cette direction (ou mélange les plus proches) et y fait passer le son, un filtre par oreille. Cela s'appelle la **convolution**. Le résultat est un signal stéréo qui porte les trois indices, ton cerveau entend donc le son « dehors » et non dans ta tête. La distance s'y ajoute : plus le son est loin, plus il est faible, et beaucoup de jeux ajoutent aussi l'écho de la pièce.

La démo utilise la HRTF intégrée à ton navigateur. **Mono** envoie le même son aux deux oreilles, **Panoramique stéréo** ne change que le niveau dans chaque oreille (ce que font les jeux sans audio spatial), et **Spatial (HRTF)** le filtre comme décrit ci-dessus. Observe les indicateurs des oreilles : sur le trajet « Au-dessus de la tête », le panoramique stéréo bouge à peine pendant que le drone passe au-dessus de toi.

L'audio spatial a deux limites bonnes à connaître :

- **Toutes les oreilles sont différentes.** Une HRTF mesurée sur les oreilles de quelqu'un d'autre convient à la plupart des gens, mais pas à tous. Certains entendent derrière les sons de devant, ou tout un peu trop haut. Certains jeux proposent plusieurs profils HRTF : essaie-les et garde celui qui te semble le plus naturel.
- **Il lui faut un casque.** Avec des enceintes, chaque oreille entend les deux, ce qui mélange les signaux gauche et droit soigneusement filtrés. Utilise plutôt le réglage enceintes ou surround du jeu.

## Coût en performances

Filtrer un son pour une direction est bon marché pour un processeur moderne, mais un jeu peut en jouer des dizaines ou des centaines à la fois, et chacun a besoin de ses propres filtres, mis à jour dès que le son ou ta tête bouge. C'est pourquoi les jeux réservent en général l'audio spatial aux sons les plus importants, comme les pas, les tirs et les voix, et mélangent les sons de fond discrets de la façon ordinaire.

En pratique, cela coûte quelques pour cent d'un cœur du processeur et n'a pas d'effet visible sur les FPS. L'audio spatial n'est jamais un réglage à désactiver pour gagner en performances.

## Quand l'utiliser

- **Active-le quand tu utilises un casque**, surtout dans les jeux de tir compétitifs, où entendre si des pas sont au-dessus, en dessous ou derrière toi peut décider d'un combat.
- **N'en utilise qu'un à la fois.** Si le jeu a sa propre option HRTF, désactive Windows Sonic ou Dolby Atmos for Headphones, et inversement. Filtré deux fois, le son est étrange et plus difficile à situer.
- **Désactive-le avec des enceintes** et choisis plutôt la configuration des enceintes du jeu.
- **Si les sons semblent venir du mauvais endroit**, essaie les autres profils HRTF si le jeu en a. Si rien ne convient, la simple stéréo vaut encore mieux qu'un mixage spatial qui t'embrouille.
