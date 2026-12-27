## Ce que c'est

Les vieux films et les vieilles photos ne sont jamais parfaitement lisses. Regarde de près un ciel gris et tu verras de fins points qui dansent d'une image à l'autre. C'est le **grain de film** : la pellicule est couverte de minuscules cristaux qui réagissent à la lumière et qui, après le développement, forment l'image. Plus la pellicule est sensible, plus le grain est gros, c'est pourquoi les scènes de nuit en ont le plus.

L'image d'un jeu n'a pas de pellicule, elle est donc parfaitement propre. Le réglage **Grain de film** y ajoute un bruit animé pour qu'elle semble filmée par une caméra. Les jeux d'horreur, les jeux de guerre et ceux qui imitent les vieux films s'en servent le plus.

Dans le menu, c'est soit Activé/Désactivé, soit un curseur d'intensité. Il peut aussi s'appeler **Film grain**, **Grain** ou **Bruit**.

## Comment ça marche

C'est un effet de **post-traitement**, l'un des plus simples qui soient :

1. Pour chaque pixel, le jeu prend un nombre au hasard entre -1 et 1. Certains jeux le calculent, d'autres le lisent dans une petite texture de bruit toute prête qui se répète sur l'écran.
2. Il multiplie ce nombre par l'**intensité** et l'ajoute à la couleur du pixel. Certains pixels deviennent un peu plus clairs, d'autres un peu plus sombres, et en moyenne la luminosité ne change pas.
3. Un instant plus tard, il recommence avec de nouveaux nombres, le bruit bouge donc.

Cela se passe tout à la fin, après le **tone mapping**, quand l'image a déjà ses couleurs définitives. Sinon, d'autres effets comme le bloom ou la netteté prendraient le bruit pour une partie de la scène.

Quelques détails décident si cela ressemble à du cinéma ou à une mauvaise réception télé :

- **Luminosité.** Sur une vraie pellicule, le grain se voit le plus dans les tons sombres et moyens et disparaît presque dans le blanc pur. La démo fait pareil : compare la fenêtre et la porte sous la loupe.
- **Taille.** Un grain d'un pixel est très fin, et presque invisible sur un écran 4K. Un plus gros se voit mieux, mais il est plus grossier et cache plus de détails. C'est pourquoi les meilleures versions lient la taille du grain à celle de l'écran, pas aux pixels.
- **Mouvement.** Les films passent à 24 images par seconde, leur grain change donc 24 fois par seconde. Si un jeu le change à chaque image à 144 FPS, ton œil mélange plusieurs motifs en un seul, et le même grain paraît plus faible. Et s'il ne bouge pas du tout, on dirait que tu regardes l'image à travers une vitre sale.
- **Couleur.** Un bruit identique pour le rouge, le vert et le bleu ne change que la luminosité et ressemble à un film en noir et blanc. Un bruit séparé pour chaque couleur donne des points colorés, comme une photo de téléphone prise dans le noir.

### Il peut aussi cacher un défaut

Les écrans montrent en général 256 niveaux de chaque couleur. Dans un ciel sombre ou du brouillard, cela ne suffit pas pour une transition douce, tu vois donc de larges bandes, le **banding**. Un peu de bruit casse les bords des bandes, et la transition paraît de nouveau douce. Cette astuce s'appelle le **dithering**. Beaucoup de jeux en utilisent toujours une version très faible, même quand le grain de film est désactivé.

## Coût en performances

Pratiquement aucun. C'est un nombre au hasard et une addition par pixel, sans image en plus et avec au maximum une minuscule texture de bruit. Tu ne verras pas de différence dans les FPS.

Il y a pourtant un coût ailleurs. Si tu **streames ou enregistres** ton jeu, le grain donne beaucoup de travail à la compression vidéo : chaque image est pleine de nouveaux détails aléatoires qu'on ne peut pas prédire à partir de la précédente. Au même débit, la vidéo est moins belle, avec des blocs plus visibles. Les méthodes d'upscaling comme DLSS et FSR n'aiment pas non plus le bruit, c'est pourquoi le grain devrait être ajouté après elles.

## Quand l'utiliser

- **C'est une question de goût.** Il ne change ni les performances ni ce qui se passe dans le jeu, essaie donc les deux et garde ce qui te plaît.
- **Laisse-le activé** dans les jeux lents, sombres et à forte ambiance si tu aimes l'aspect cinéma. Les artistes comptent souvent dessus, et il rend les surfaces très propres moins artificielles.
- **Désactive-le** si tu veux une image propre et nette, ou si le scintillement te fatigue les yeux.
- **Dans les jeux compétitifs**, désactive-le. Un bruit qui bouge dans le noir est exactement ce que tu ne veux pas là où un ennemi pourrait se tenir.
- **Désactive-le quand tu streames** ou enregistres, car la vidéo sera plus belle au même débit.
- **Si tu vois des bandes dans un ciel sombre**, un peu de grain peut aider.
