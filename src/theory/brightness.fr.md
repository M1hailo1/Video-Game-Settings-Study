## Ce que c'est

Au premier lancement, beaucoup de jeux montrent un écran noir avec un logo et disent : « Bouge le curseur jusqu'à ce que le logo soit à peine visible. » Ils le demandent parce que chaque écran est différent, et la lumière de chaque pièce aussi. Une scène mystérieusement sombre pour l'artiste du studio peut n'être qu'un rectangle noir sur ton moniteur.

Le curseur s'appelle en général **Luminosité** ou **Gamma**, et les noms sont souvent confondus : ce qu'un jeu appelle Luminosité est presque toujours le gamma. La différence compte, car ils ne font pas la même chose à l'image. Certains jeux proposent aussi le **Contraste**.

## Comment ça marche

Chaque pixel a un ton entre 0 (noir) et 1 (blanc). Ces réglages changent ce nombre juste avant que l'image parte vers le moniteur. Le graphique de la démo le montre : le ton dessiné par le jeu est en bas, et ce qu'il devient est à gauche. La ligne en pointillés veut dire « aucun changement ».

### Gamma

Le gamma élève le ton à une puissance. Le noir (0) et le blanc (1) restent à leur place, et tout ce qui est **entre les deux** bouge. Avec un gamma plus élevé, la ligne se courbe vers le haut et les tons sombres s'éclaircissent le plus : tu vois dans les ombres, et le ciel n'est pas brûlé.

Le nom vient des vieux moniteurs à tube. Avec la moitié du signal, ils ne donnaient pas la moitié de la lumière mais environ un cinquième, car la lumière suivait le signal à la puissance **2,2** environ. Depuis, les images sont enregistrées en tenant compte de cela. C'est aussi utile, car nos yeux distinguent bien mieux les tons sombres que les clairs, et une plus grande part des 256 niveaux va donc aux sombres.

Dans la démo, 1 veut dire « aucun changement » et un nombre plus élevé est plus clair. Certains jeux affichent plutôt la valeur du moniteur, en général 2,2, et un nombre plus élevé peut y donner une image plus **sombre**. Le mieux est de te fier à tes yeux.

### Luminosité

La vraie luminosité ajoute la même quantité à chaque ton, toute la ligne monte ou descend donc. Le noir n'est plus noir mais gris, et les tons les plus clairs touchent le plafond : tout ce qui dépasserait 1 devient le même blanc, et les nuages dans l'embrasure de la porte disparaissent. Cela s'appelle l'**écrêtage** (clipping). Dans l'autre sens, la même chose arrive aux tons sombres, qui deviennent un noir uni.

### Contraste

Le contraste éloigne les tons du milieu : les sombres deviennent plus sombres et les clairs plus clairs. Un peu rend l'image plus vivante, beaucoup coupe les deux extrémités. Moins de 100 % rend tout gris et plat.

Les nombres sous les options montrent combien de pixels ont été perdus à chaque extrémité. Un détail tombé dans le noir pur ou le blanc pur ne peut plus être ramené par rien, pas même par le moniteur.

### Pourquoi la pièce compte

Un écran ne peut rien montrer de plus sombre que la lumière qui s'y reflète. Dans une pièce sombre, le noir est vraiment noir. Si le soleil tape sur l'écran, le reflet couvre les tons les plus sombres, et avec eux tout ce qui se cache dans les ombres. Choisis « Au soleil » dans la démo et essaie de trouver les trois gardes. C'est pourquoi un réglage parfait la nuit est trop sombre en journée.

### Comment marche le calibrage

Le logo est dessiné dans un ton juste au-dessus du noir. Si tu ne le vois pas, ton écran et ta pièce avalent les tons sombres, le gamma doit donc monter. Si tu le vois nettement, les ombres sont trop claires et le jeu perd son ambiance. « À peine visible » est le point où rien n'est perdu et où le noir est encore noir.

## Coût en performances

Aucun. C'est un minuscule calcul par pixel, que le jeu fait de toute façon en préparant l'image pour l'écran. Aucun de ces réglages ne change le nombre d'images par seconde.

Le seul prix est la qualité, et seulement si tu vas trop loin. Un écran ordinaire a 256 niveaux par couleur, les zones sombres fortement éclaircies peuvent donc montrer des bandes (**banding**), car quelques niveaux ont été étirés sur une large plage.

## Quand l'utiliser

- **Règle d'abord le moniteur**, puis le jeu. Si le moniteur lui-même est mal réglé, tous les jeux auront l'air faux.
- **Fais le calibrage à l'heure et dans la lumière où tu joues d'habitude**, et refais-le si la pièce change.
- **Si c'est trop sombre, monte le gamma**, pas la luminosité. Tu verras dans les ombres sans que le noir devienne gris.
- **Dans les jeux compétitifs**, beaucoup montent le gamma plus que l'artiste ne le voulait, pour que personne ne puisse se cacher dans le noir. C'est moins beau, mais cela aide.
- **Dans les jeux d'horreur**, résiste à la tentation. L'obscurité fait partie du jeu, et avec un gamma élevé, une cave effrayante devient un couloir gris.
- **Si tu as activé le HDR**, ces réglages ne s'appliquent souvent plus, et le jeu en a d'autres pour le HDR.
