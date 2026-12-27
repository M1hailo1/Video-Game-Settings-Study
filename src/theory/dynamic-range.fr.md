## Ce que c'est

La **plage dynamique** est l'écart entre les sons les plus faibles et les plus forts d'un mixage. Le volume se mesure en **décibels** (dB), une échelle où 10 dB de plus semblent environ deux fois plus forts. Dans un film ou un jeu mixé pour le cinéma, une explosion peut dépasser un chuchotement de 30 dB ou plus, et sembler donc à peu près huit fois plus forte. C'est ce contraste qui rend les explosions énormes.

Cela ne marche que dans la bonne pièce. Avec de bonnes enceintes dans une pièce calme, on entend nettement les deux extrémités. Sur les haut-parleurs d'une télé, un portable, ou tard le soir quand tu dois garder le volume bas, c'est le problème classique : tu montes le son pour comprendre les dialogues, et l'explosion suivante est bien trop forte. Alors tu le baisses et tu rates la réplique d'après.

Le réglage **Plage dynamique** choisit quelle part de ce contraste le jeu garde. C'est souvent une liste de préréglages, comme **Large / Moyenne / Étroite**, **Home cinéma / TV / Casque**, ou un interrupteur **Mode nuit**. Les télés, les amplis AV et Windows (**Loudness Equalization**, égalisation du volume) ont leurs propres réglages semblables.

## Comment ça marche

Un jeu ne garde pas plusieurs mixages. Il joue tous ses sons dans un seul et le fait passer à la fin par un **compresseur**, qui baisse automatiquement le volume quand le son devient fort.

1. **Seuil** (threshold). Sous ce niveau, le compresseur ne fait rien. Les sons faibles passent intacts.
2. **Taux** (ratio). Au-dessus du seuil, le son ne monte que d'une partie de la valeur. À 4:1, un son qui dépasse le seuil de 8 dB n'en ressort que 2 dB au-dessus. Un compresseur au taux très élevé, comme 20:1, s'appelle un **limiteur** : presque rien ne dépasse le seuil.
3. **Attaque et relâchement.** À quelle vitesse le compresseur réagit quand un son fort commence (quelques millisecondes), et à quelle vitesse il lâche quand il finit (quelques centaines de millisecondes). S'il lâche trop lentement, tout ce qui suit une explosion reste trop faible. S'il lâche trop vite, on entend le volume « pomper ».
4. **Gain de compensation** (makeup gain). Maintenant que les parties les plus fortes sont plus basses, tout le mixage est remonté. C'est ce qui rend les chuchotements plus forts. Les parties fortes restent à peu près où elles étaient, et les faibles s'en rapprochent.

Dans la démo, le graphique montre en gris le niveau avant le compresseur et en couleur ce que tu entends. En **Large**, les deux lignes sont pareilles, et l'écart entre les explosions et les chuchotements est d'environ 30 dB. **Moyenne** remonte les chuchotements et réduit l'écart à environ 15 dB, et **Nuit** comprime si fort qu'il n'en reste qu'environ 8. Regarde « Le compresseur baisse de » bondir à chaque explosion.

La compression a un prix. Le son devient plus plat : les explosions perdent leur punch, et dans un jeu il est plus difficile de juger à quelle distance est une chose, car un son lointain et un proche finissent presque au même volume. Les bruits discrets, comme le vent ou le bourdonnement du fond, deviennent aussi plus forts.

## Coût en performances

Aucun qui mérite d'être mentionné. Un compresseur fait quelques calculs par échantillon de son, et le jeu n'en a qu'un pour tout le mixage. Même un processeur modeste s'en charge sans effet mesurable sur les FPS. Ce réglage ne concerne que la façon dont tu veux que le jeu sonne.

## Quand l'utiliser

- **Large** avec de bonnes enceintes ou un bon casque, dans une pièce calme, à un volume normal. C'est le mixage voulu par les concepteurs sonores.
- **Moyenne** (souvent « TV ») sur les haut-parleurs d'une télé ou d'un portable, ou dans une pièce avec un peu de bruit de fond.
- **Nuit** quand tu joues tard, dois garder le volume bas ou es dans un endroit bruyant comme un train. C'est aussi un bon choix si tu as du mal à comprendre les dialogues.
- **Prends soin de tes oreilles.** Si tu montes le volume en Large juste pour entendre les dialogues, les parties fortes peuvent atteindre des niveaux qui abîment ton audition avec le temps, surtout au casque. Prends plutôt une plage plus étroite.
- **Dans les jeux compétitifs**, certains prennent une plage plus étroite pour que les pas discrets soient plus forts, d'autres préfèrent Large, car il est plus facile de juger la distance d'un son. Essaie les deux.
