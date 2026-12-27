## Ce que c'est

Tout ce que tu entends dans un jeu appartient à quelques groupes : la **musique**, les **effets sonores** (pas, tirs, portes, météo, un marteau sur une enclume) et les **dialogues** (les voix des personnages). Beaucoup de jeux en ajoutent, comme l'**ambiance**, les **sons de l'interface** ou le **chat vocal**. Les réglages du **mixage du volume** donnent à chaque groupe son curseur, plus un curseur **Général** qui monte ou baisse tout ensemble.

Les concepteurs sonores mixent le jeu pour que tout s'accorde, mais ils ne peuvent pas savoir où tu joueras. Sur les haut-parleurs d'une télé, la musique peut couvrir les voix, dans un jeu de tir tu veux peut-être entendre les pas plus que la bande-son, et certains préfèrent simplement une musique discrète. Les curseurs te permettent d'adapter l'équilibre à ta situation. Certains jeux proposent aussi des préréglages, comme **Équilibré**, **Musique** ou **Dialogues en avant**.

## Comment ça marche

Dans le jeu, chaque son est envoyé vers un **bus** : un canal qui réunit tous les sons d'un même genre, comme les curseurs d'une table de mixage. Chaque curseur règle le volume d'un bus, et tous les bus se rejoignent ensuite sur le bus général, dont le curseur règle le résultat final.

1. **Chaque son joue à son propre niveau.** Un chuchotement et une explosion sont déjà équilibrés entre eux dans le bus des effets.
2. **Le curseur du bus change tout le groupe.** Mettre Musique sur 50 % baisse chaque morceau d'autant, sans toucher aux dialogues ni aux effets.
3. **Le curseur général change tout.** Il vient après les autres, il change donc le volume total du jeu sans modifier l'équilibre.

**Les curseurs suivent le volume perçu, pas la force du signal.** Nos oreilles entendent le volume sur une échelle logarithmique, mesurée en **décibels** (dB). Si un curseur à 50 % divisait simplement le signal par deux, cela ne ferait que 6 dB de moins, et la plus grande partie de sa course ne ferait presque rien. Les jeux lui appliquent donc une courbe. Dans la démo, 50 % est environ 12 dB plus bas, ce qui semble à peu près moitié moins fort, et 0 % est le silence complet (−∞ dB). Le nombre à côté de chaque curseur montre la valeur en dB.

Beaucoup de jeux **atténuent** aussi automatiquement la musique et les effets (_ducking_) : ils les baissent un peu dès qu'un personnage parle, puis les ramènent. Les dialogues restent ainsi clairs sans que tu touches à rien.

Dans la démo, chaque canal a un indicateur de niveau, et l'anneau au-dessus de sa source grandit avec lui. Essaie le préréglage Musique : le luth remplit la place et le villageois devient difficile à comprendre. Passe à Dialogues, et chaque mot redevient clair.

## Coût en performances

Aucun. Changer le volume d'un bus est une multiplication par échantillon de son, la chose la moins chère qu'un ordinateur puisse faire avec de l'audio. Le jeu mixe de toute façon tous ses bus, quoi que disent les curseurs. Même couper complètement un canal n'économise rien de sensible, car la plupart des jeux continuent de jouer les sons en silence, pour qu'ils soient au bon endroit si tu les remontes.

## Quand l'utiliser

- **Commence avec les dialogues à 100 %**, les effets vers 70 à 80 % et la musique vers 50 à 60 %. C'est proche du mixage des films : les voix au-dessus, le monde juste en dessous et la musique à la base.
- **Baisse la musique dans les jeux compétitifs**, ou coupe-la. Les pas et les rechargements sont dans le bus des effets, et ils t'en disent bien plus que la bande-son.
- **Monte les dialogues ou baisse la musique** si tu actives souvent les sous-titres parce que tu ne comprends pas les personnages.
- **Sers-toi de Général pour équilibrer le jeu avec d'autres applications**, comme un chat vocal ou de la musique en fond. Pour le volume total, celui du système ou du casque marche tout aussi bien.
- **Ne mets pas tout à 100 %** pour rendre le jeu plus fort. Beaucoup de jeux sont mixés pour bien sonner avec certains curseurs plus bas, et tout monter peut saturer les moments forts.
