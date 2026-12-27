## Ce que c'est

Un jeu n'envoie pas « le son » comme un seul signal. Il envoie un ensemble de **canaux**, un pour chaque enceinte qu'il s'attend à trouver chez toi. Le réglage **Configuration des enceintes** dit au jeu quel doit être cet ensemble :

- **Casque** : deux canaux, un par oreille, filtrés pour que les sons semblent venir de partout autour de toi (voir Audio spatial).
- **Stéréo** : deux canaux, **gauche** et **droit**, pour deux enceintes ou une télé.
- **5.1** : cinq enceintes complètes autour de toi (avant gauche, **centre**, avant droite et deux **surrounds** un peu derrière toi) plus un **caisson de basses** pour les graves profonds. Le « .1 » est le caisson : il ne joue que les notes les plus graves, il compte donc pour un dixième de canal.
- **7.1** : comme le 5.1, mais les surrounds passent sur tes côtés et deux enceintes de plus sont derrière toi.

Le réglage doit correspondre à ce que tu as vraiment. Sinon, le jeu et ton matériel ne sont pas d'accord sur la place de chaque son, et quelque chose se perd en route.

## Comment ça marche

**Le jeu place chaque son entre des enceintes.** Pour chaque son, il connaît la direction par rapport à toi. Il l'envoie alors aux deux enceintes de part et d'autre de cette direction, davantage à la plus proche. Un hélicoptère droit devant toi joue dans l'enceinte du centre. Quand il part vers la droite, il glisse du centre à l'enceinte avant droite, puis au surround droit, et ainsi de suite autour de toi. Cela s'appelle le **panning**. La puissance totale reste la même, le son garde donc son volume pendant qu'il se déplace.

**La stéréo ne peut répartir qu'entre la gauche et la droite.** Un son derrière toi arrive au même endroit qu'un son devant toi, au milieu. C'est pourquoi la stéréo ne distingue pas l'avant de l'arrière.

**Les dialogues ont en général leur propre canal.** En 5.1 et 7.1, les voix vont à l'enceinte du **centre**, elles restent donc claires et devant toi quoi qu'il se passe autour. En stéréo, elles sont partagées également entre la gauche et la droite, et semblent ainsi venir du milieu.

**Le caisson ne reçoit que les graves.** Les explosions, les moteurs et le battement du rotor d'un hélicoptère lui sont envoyés par un filtre qui ne garde que les basses, en général sous 120 Hz environ. Nous entendons à peine de quelle direction viennent des sons aussi graves, un seul caisson peut donc être n'importe où dans la pièce.

**Quand le réglage et le matériel ne correspondent pas :**

- **Plus de canaux que d'enceintes** (par exemple 7.1 sur deux enceintes) : les canaux en trop n'ont nulle part où aller. Souvent, Windows ou un ampli AV les mélange dans tes enceintes, ce qui sauve le son mais pas sa direction : tout ce qui est derrière toi vient alors de devant. Si rien ne les mélange, ils sont simplement perdus. Un canal central manquant est la cause classique de « je n'entends pas les dialogues ». La démo montre ce second cas, pour que tu voies ce qu'il y avait dans les canaux perdus.
- **Moins de canaux que d'enceintes** (par exemple stéréo sur du 5.1) : les enceintes en trop ne reçoivent rien et restent muettes. Certains amplis peuvent deviner quoi leur envoyer (_upmix_), mais les vraies directions du jeu ont disparu.
- **Mode casque sur des enceintes** : le jeu filtre le son comme s'il allait droit dans chaque oreille. Avec des enceintes, chaque oreille entend aussi l'autre enceinte et la pièce, le filtrage colore donc bizarrement le son au lieu de le placer autour de toi.
- **Stéréo ou surround au casque** : la stéréo marche, mais sans avant ni arrière. Les canaux surround sont mélangés en deux, ce qui perd de nouveau les mêmes directions. Le mode casque du jeu fait bien mieux.

Dans la démo, le panneau liste chaque canal et dit s'il joue, est perdu ou reste muet. Les canaux perdus apparaissent dans la pièce comme des contours rouges là où le jeu attendait une enceinte. La démo recrée chaque enceinte de ton installation autour de toi avec les mêmes filtres d'oreille que l'Audio spatial : au casque, tu entends donc où se trouve chacune.

## Coût en performances

Aucun qui mérite d'être mentionné. Le jeu calcule de toute façon la direction de chaque son, et le répartir entre deux, six ou huit canaux demande quelques multiplications par son. Le mode casque coûte un peu plus, car il filtre chaque son pour chaque oreille, mais même cela est minuscule à côté des graphismes.

## Quand l'utiliser

- **Choisis exactement ce que tu as.** Casque pour n'importe quel casque, Stéréo pour deux enceintes, une télé ou un portable, 5.1 ou 7.1 seulement si autant d'enceintes sont vraiment branchées.
- **Vérifie aussi Windows.** Dans les paramètres du son, la configuration des haut-parleurs de ton périphérique de sortie (stéréo, 5.1 ou 7.1) doit correspondre au jeu. Beaucoup de jeux la lisent là, et une mauvaise peut couper des canaux avant même que le jeu ait son mot à dire.
- **Sur une télé ou une barre de son**, prends Stéréo sauf si elle a vraiment des enceintes surround. La plupart des télés mélangent de toute façon le surround.
- **Au casque, utilise le mode casque du jeu**, ou Stéréo avec l'audio spatial activé. Ne choisis pas 7.1 pour un « meilleur » son : deux oreilles n'entendent pas huit canaux sans le filtrage que le mode casque fait déjà.
- **Si les dialogues manquent ou sont très faibles**, le canal central est probablement perdu. Règle le jeu et Windows sur la même disposition, ou passe les deux en Stéréo.
