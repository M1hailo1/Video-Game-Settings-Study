## Ce que c'est

Ce réglage change à quel point la caméra bouge toute seule, sans ta souris. Il y a deux effets différents derrière :

- **Tremblement de la caméra** (camera shake) : une courte secousse après une explosion, un coup ou un tir.
- **Balancement de la tête** (head bob) : un mouvement constant au rythme de tes pas, surtout dans les jeux à la première personne.

Les deux existent pour l'impact. Une explosion qui ne bouge pas l'image paraît faible, et marcher sans balancement donne l'impression de glisser.

## Comment ça marche

### Un choc qui s'estompe

Le jeu retient un nombre : la force du choc. Une explosion l'augmente, puis il revient lentement à zéro. Une explosion plus proche ajoute plus qu'une lointaine.

La démo met ce nombre au carré avant de bouger la caméra. Les petits coups restent petits, et une grosse secousse finit en douceur. Sur le graphique, la ligne en pointillés montre la limite et la ligne pleine où est vraiment la caméra.

### Décalage ou rotation

La caméra peut se **décaler** ou **tourner**, et la différence est grande :

- La décaler de 9 cm déplace une cible à 20 mètres des mêmes 9 cm. Tu le vois à peine.
- La tourner de seulement 2,6 degrés déplace la même cible d'environ 90 cm.

C'est pourquoi la rotation semble bien plus forte et nuit bien plus à ta visée. Active « Réticule », choisis un type puis l'autre, et compare la ligne « Écart à 20 m ».

### Pourquoi certains tremblements font bon marché

Le plus simple est de faire sauter la caméra à un endroit aléatoire à chaque fois. L'image scintille alors, et tes yeux ne peuvent pas la suivre.

Une meilleure façon est un **bruit lisse** (le bruit de Perlin, par exemple). Il est tout aussi imprévisible, mais les valeurs voisines se ressemblent, la caméra glisse donc au lieu de sauter.

### Le balancement en rythme

Deux pas font un cycle. Pendant ce temps, la tête descend et monte deux fois, mais ne va qu'une fois à gauche et à droite. Le jeu utilise donc deux vagues, l'une deux fois plus rapide que l'autre.

Le rythme dépend de la distance parcourue, pas du temps. C'est pourquoi le balancement accélère tout seul quand tu cours et se calme quand tu t'arrêtes.

### Pourquoi il donne la nausée à certains

Tes yeux voient ta tête se balancer, alors que ton oreille interne signale que tu es assis sans bouger. Le cerveau reçoit deux messages opposés, et certaines personnes ont la nausée. Ce qui dure dérange le plus, et c'est exactement ce que fait le balancement.

Quand tu marches vraiment, tu le remarques à peine, car tes yeux corrigent le mouvement de ta tête. Les oiseaux le font avec toute la tête : regarde le canari dans la cage. La cage et le corps se balancent, mais la tête reste en place.

Un **point au milieu de l'écran** aide certaines personnes, car il donne aux yeux quelque chose qui ne bouge pas.

## Comment les jeux l'appellent

- **Tremblement de la caméra**, **Secousses de la caméra** ou **Secousses de l'écran** : le tremblement.
- **Balancement de la tête** ou **Oscillation de la caméra** : le balancement.
- **Mouvements de caméra** ou **Réduire les mouvements** change parfois les deux à la fois.
- **Balancement de l'arme** : le mouvement de l'arme dans tes mains. Il reste souvent même quand celui de la caméra est désactivé, comme la cage dans la démo.
- **Point permanent** ou **Point central** : le point au milieu, en général parmi les options d'accessibilité.

## Coût en performances

Aucun. La caméra est de toute façon placée à chaque image, et ceci n'ajoute que quelques calculs. Change-le pour ton confort, pas pour les FPS.

## Quand l'utiliser

- **Si les jeux te donnent la nausée**, désactive d'abord le balancement, puis le tremblement. Un champ de vision plus large aide aussi, tout comme désactiver le flou de mouvement.
- **Dans les jeux compétitifs**, désactive tout ce que tu peux. Une cible est plus facile à suivre quand l'image est immobile.
- **Dans les jeux à histoire et d'horreur**, gardes-en au moins un peu, car l'impact fait partie du jeu.
- **Si le jeu n'a qu'un curseur**, 30 à 40 pour cent est un bon début : tu sens les coups, et l'image reste lisible.
