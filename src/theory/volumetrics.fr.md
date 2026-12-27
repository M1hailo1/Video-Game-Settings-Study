## Ce que c'est

Dans un air pur, tu ne vois la lumière que lorsqu'elle touche quelque chose. Quand il y a du brouillard, de la fumée ou de la poussière, une partie de la lumière rebondit en chemin sur les minuscules particules et atteint ton œil. Tu vois alors le **faisceau** lui-même : des phares dans le brouillard, ou le soleil par la fenêtre d'une pièce poussiéreuse.

L'**éclairage volumétrique** calcule cette lumière dans l'air. Le nom vient du fait qu'on n'éclaire pas seulement les surfaces, mais aussi le volume entre elles.

## Comment ça marche

### Brouillard simple

La méthode la plus ancienne ne regarde que la distance : plus une chose est loin, plus elle prend la couleur du brouillard. C'est presque gratuit et parfait pour cacher le lointain. Mais un tel brouillard ne sait pas où sont les lumières, il n'a donc pas de faisceaux. Compare « Brouillard simple » avec « Élevé » et observe la lampe.

### Pas à pas

Pour un brouillard volumétrique, le jeu envoie un rayon par chaque pixel et avance le long de ce rayon, de la caméra à la première surface. Cela s'appelle le **ray marching**. À chaque point du chemin, il demande :

1. Quelle est l'épaisseur du brouillard ici ?
2. Quelles lumières atteignent ce point, et lesquelles sont bloquées ?
3. Quelle part de cette lumière va vers la caméra ?

Tous les points additionnés donnent la lumière captée par le brouillard. En même temps, le brouillard **cache** ce qui est derrière lui, les choses lointaines s'effacent donc.

### Des ombres dans l'air

C'est grâce à la deuxième question que les faisceaux paraissent vrais. La réponse est lue dans la **carte d'ombres**, la même qui fait les ombres au sol. C'est pourquoi les poteaux et le nocturne laissent des traînées sombres dans le brouillard éclairé. Le clair de lune de la démo ne ressemble à un faisceau que parce qu'il passe entre les maisons et à travers l'échafaudage.

### Diffusion vers l'avant

Les gouttelettes de brouillard ne diffusent pas la lumière également dans toutes les directions. La plus grande partie continue presque tout droit. C'est pourquoi des phares dans le brouillard t'éblouissent quand ils pointent vers toi, alors que le faisceau de ta propre lampe est bien plus faible. Monte « Diffusion vers l'avant », puis tourne la caméra vers les phares et à l'opposé.

### Bandes, bruit et flou

Avec peu de pas, tous les pixels vérifient les mêmes distances et tu vois des **bandes** dans le brouillard. Choisis 8 pas et « Rien » pour cacher les bandes.

L'astuce est de faire partir chaque pixel d'un endroit un peu différent. Les bandes deviennent alors du **bruit**, et le bruit s'enlève facilement en faisant la moyenne des pixels voisins. On ne mélange que des pixels à une distance semblable, pour que le brouillard ne déborde pas des contours. Beaucoup de jeux utilisent aussi les images précédentes, c'est pourquoi le brouillard laisse parfois une traînée derrière une lumière rapide.

### Résolution plus basse

Le brouillard n'a pas de détails nets, on le calcule donc en général à la moitié ou au quart de la résolution, puis on l'agrandit. La moitié de la largeur et de la hauteur veut dire quatre fois moins de pixels, et quatre fois moins de travail. Le prix se voit sur les objets fins devant un faisceau.

## Comment les jeux l'appellent

- **Éclairage volumétrique**, **Brouillard volumétrique** ou simplement **Volumétrie** sont les noms les plus courants.
- **God rays**, **Light shafts** et **Rayons de lumière** désignent en général les faisceaux du soleil. Dans les jeux plus anciens, ce n'est souvent qu'un effet sur l'image : les pixels clairs sont étalés depuis le soleil vers les bords. Dès que le soleil quitte l'image, les faisceaux disparaissent.
- Le **brouillard en froxels** est la méthode de beaucoup de moteurs modernes. L'espace devant la caméra est divisé en une grille 3D, la lumière est calculée une fois pour chaque case, et les pixels n'ont plus qu'à lire la grille.

## Coût en performances

Moyen à élevé pour la carte graphique. Il dépend :

- **du nombre de pas :** deux fois plus de pas, deux fois plus de travail
- **de la résolution du brouillard,** qui est donc la principale différence entre les niveaux de qualité
- **du nombre de lumières avec des ombres :** chacune est vérifiée en chaque point

Dans la démo, « Faible » vérifie seize fois moins de points que « Élevé ». Le nombre de points par image est en bas des options.

## Quand l'utiliser

- **Dans les jeux d'horreur et ceux à forte ambiance**, laisse-le activé. Le brouillard et la lumière y font partie de l'histoire.
- **S'il te manque des FPS**, mets-le sur faible ou moyen avant de le désactiver. Les faisceaux restent, et tu économises l'essentiel du coût.
- **Dans les jeux compétitifs**, choisis le niveau le plus bas : les faisceaux et la fumée peuvent cacher un adversaire. Certains jeux ne laissent pas désactiver complètement le brouillard pour cette raison, afin que personne n'ait l'avantage.
- **Si tu vois du grain ou un scintillement dans le brouillard**, cela vient d'un nombre de pas trop faible. Un niveau plus élevé le réduit.
