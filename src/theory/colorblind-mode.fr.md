## Ce que c'est

Les jeux adorent parler en couleurs : ton équipe est verte, l'ennemi rouge, un cercle vert te soigne et un rouge te blesse. Pour une personne **daltonienne**, certaines de ces couleurs sont presque pareilles, et le message se perd.

Un **mode daltonien** change l'image pour que les couleurs importantes redeviennent faciles à distinguer. Selon le jeu, c'est un filtre sur tout l'écran, d'autres couleurs pour les équipes et les objets, ou des formes et des icônes en plus.

Le problème n'est pas rare. Environ **1 homme sur 12 et 1 femme sur 200** d'origine nord-européenne ont une forme de daltonisme ; la part est plus faible dans la plupart des autres populations. Dans une partie à dix joueurs, il y a de bonnes chances qu'au moins l'un d'eux voie les couleurs autrement. Très peu ne voient qu'en noir et blanc. La plupart voient beaucoup de couleurs, simplement moins que les autres.

## Comment ça marche

L'œil voit la couleur avec trois types de cellules appelées **cônes**. Chaque type est le plus sensible à une autre partie de la lumière, en gros le rouge, le vert et le bleu, et le cerveau compare leurs signaux. Si un type manque, une partie de cette comparaison disparaît, et les couleurs qui ne diffèrent que par là se ressemblent.

| Type         | Cônes touchés | Ce qui se confond                                                | Fréquence              |
| ------------ | ------------- | ---------------------------------------------------------------- | ---------------------- |
| Protanopie   | Rouge         | Le rouge, le vert et le brun ; le rouge paraît aussi plus sombre | Environ 1 % des hommes |
| Deutéranopie | Vert          | Le rouge, le vert et l'orange ; le bleu et le violet             | Environ 1 % des hommes |
| Tritanopie   | Bleu          | Le bleu et le vert ; le jaune et le rose                         | Très rare              |

Les noms en **-anopie** veulent dire que les cônes manquent. Les noms en **-anomalie** veulent dire qu'ils fonctionnent, mais que leur sensibilité est décalée. Cette forme plus légère est bien plus courante : la deutéranomalie à elle seule touche environ 5 % des hommes. Le curseur d'intensité de la démo couvre tout ce qui est entre les deux.

Les jeux aident de trois façons, et tu peux essayer chacune dans la démo :

- **Un filtre sur toute l'image.** Le jeu calcule quelle partie de chaque couleur le joueur ne voit pas et la déplace vers des couleurs qu'il voit. Le rouge qui serait perdu reçoit par exemple un peu de bleu. Un développeur peut vite l'ajouter à un jeu fini, mais cela change aussi le ciel, l'herbe et la peau des gens. Et comme il n'y a qu'un nombre limité de couleurs à répartir, réparer une paire peut en gâcher une autre.
- **De nouvelles couleurs pour ce qui compte.** Le jeu ne change que les couleurs qui ont un sens. Le bleu et l'orange sont le choix habituel, car ils restent différents dans les deux types de daltonisme rouge-vert. Les meilleurs jeux te laissent choisir chaque couleur.
- **Des formes, des icônes et du texte.** Une croix au-dessus d'un ennemi, un plus dans la zone de soin, des étoiles pour les objets rares. Le sens ne dépend plus du tout de la couleur, cela marche donc pour toutes les visions, et aussi sur un mauvais écran ou en plein soleil.

Voici à quel point un allié et un ennemi diffèrent dans la démo. Sous 10, les deux couleurs sont presque pareilles :

| Yeux         | Sans aide | Filtre | Nouvelles couleurs |
| ------------ | --------- | ------ | ------------------ |
| Protanopie   | 20        | 20     | 32                 |
| Deutéranopie | 6         | 13     | 40                 |
| Tritanopie   | 34        | 27     | 38                 |

Le filtre aide pour la deutéranopie, mais de nouvelles couleurs aident bien plus. Pour la tritanopie, le rouge et le vert n'ont jamais été le problème, le filtre les rapproche donc même un peu. Son rôle est une autre paire : le butin vert et bleu, qui passe de 13 à 19.

**La luminosité compte aussi.** Deux couleurs de luminosité différente se distinguent même quand leur teinte paraît la même. C'est pourquoi les nouvelles couleurs de la démo combinent des tons clairs et sombres. C'est aussi un bon test pour tout design : s'il reste compréhensible en noir et blanc, il marchera pour tout le monde.

**La démo est une approximation.** Elle utilise un modèle bien connu du daltonisme (Machado, Oliveira et Fernandes, 2009). Les vrais yeux diffèrent d'une personne à l'autre, et les écrans aussi. Elle montre à quoi ressemble le problème, mais ce n'est pas un test médical.

## Coût en performances

Aucun que tu remarquerais. Un filtre est un court calcul par pixel tout à la fin de l'image. Les nouvelles couleurs et les icônes ne coûtent rien, car le jeu dessine les mêmes choses, juste dans une autre couleur ou une autre forme.

## Quand l'utiliser

- **Si tu es daltonien ou daltonienne**, commence par le mode de ton type. Si tu ne le connais pas, essaie-les tous à un endroit où tu vois les deux équipes, et garde celui où elles diffèrent le plus.
- **Si le jeu te laisse choisir les couleurs**, fais cela plutôt qu'un filtre. Prends une couleur claire et une sombre que tu distingues d'un coup d'œil.
- **Active les formes, les icônes et les contours des ennemis** chaque fois qu'ils existent. Ils aident quel que soit ton type.
- **Si le filtre a un curseur d'intensité**, commence bas. Trop rend toute l'image étrange sans aider davantage.
- **Si ton jeu n'a pas ce mode**, Windows a ses propres filtres de couleur dans Paramètres → Accessibilité → Filtres de couleur. Ils changent tout à l'écran, mais certains jeux en plein écran exclusif peuvent les ignorer.
- **Même avec une vision normale**, une autre couleur d'ennemi peut aider. Beaucoup la passent en jaune ou en violet simplement parce qu'elle ressort mieux sur la carte.
