## Ce que c'est

Sans accélération, seule compte la **distance** que parcourt ta souris. Avec elle, la **vitesse** compte aussi : un mouvement rapide tourne la caméra plus qu'un lent, alors que ta main a parcouru la même distance.

L'idée est d'avoir les deux avantages à la fois. Un mouvement lent est précis, et un rapide te retourne sans que tu soulèves la souris.

## Comment ça marche

### Une sensibilité qui change sans cesse

La souris indique constamment de combien elle a bougé. Avec la distance et le temps, le jeu calcule la vitesse de ta main et choisit la sensibilité en fonction. Le graphique dans le coin de la démo montre exactement cela : une main lente est à gauche, une rapide à droite, et la hauteur de la ligne dit de combien la caméra tourne par centimètre.

Sans accélération, la ligne est plate. Avec elle, la ligne monte, en général jusqu'à une limite.

### Pourquoi elle gêne la mémoire musculaire

Quand tu répètes assez souvent la même rotation, ta main la retient comme un mouvement d'une certaine longueur. Avec l'accélération, la longueur ne suffit plus, il faut aussi retrouver le tempo.

Dans la démo, la main a appris un mouvement de 10 cm qui tourne exactement de 60 degrés à un tempo moyen :

| Tempo           | Sans accélération | Avec accélération |
| --------------- | ----------------- | ----------------- |
| Lent (1 s)      | 60°               | 44°               |
| Moyen (0,41 s)  | 60°               | 60°               |
| Rapide (0,15 s) | 60°               | 106°              |

Dans un moment tendu, ta main bouge plus vite qu'à l'entraînement, la caméra dépasse donc la cible.

Il y a encore une conséquence. Si tu vas vite vers la droite et reviens lentement au même endroit du tapis, la caméra ne revient pas là où elle a commencé.

### Pourquoi le test éteint la lumière

Tant que tu vois la cible, tes yeux corrigent ta main et cachent l'erreur. Dans le noir, il ne reste que ce que ta main a retenu. Fais le test avec et sans accélération, puis compare les colonnes « Lent » et « Rapide ». Un peu d'erreur reste même sans accélération, car les mains ne sont pas parfaites non plus.

## Windows a sa propre accélération

Les réglages de la souris dans Windows ont une option appelée **Améliorer la précision du pointeur**. C'est en réalité une accélération de la souris, et elle est en général activée dès le départ. Sur le bureau, elle peut être utile.

Beaucoup de jeux la contournent en lisant la souris directement, ce qui s'appelle **Raw Input**. Si un jeu ne l'a pas, l'accélération de Windows agit aussi dans le jeu.

La démo demande également au navigateur les mouvements sans cet ajout. Si le navigateur ne le permet pas, l'accélération de Windows peut influencer tes résultats au test.

## Comment les jeux l'appellent

- **Accélération de la souris** est le nom le plus courant.
- **Raw Input** ou **Entrée brute** enlève l'influence de Windows. Cela ne désactive pas forcément une accélération que le jeu ajoute lui-même.
- **Lissage de la souris** est autre chose : il fait la moyenne de tes mouvements, la caméra traîne donc un peu derrière ta main. Mieux vaut le désactiver aussi.
- À la manette, une option semblable s'appelle **Accélération de la caméra** ou **Accélération de la rotation**, mais là, la caméra accélère pendant que tu maintiens le stick.

## Coût en performances

Aucun. C'est une multiplication par mouvement de souris.

## Quand l'utiliser

- **Désactive-la pour les jeux de tir.** On apprend plus facilement quand le même mouvement donne toujours la même rotation.
- **Active Raw Input** si le jeu l'a.
- **Si tu joues sur un petit tapis**, l'accélération peut t'aider à te retourner. Essaie d'abord une sensibilité plus élevée.
- **Si tu l'utilises depuis des années et touches tes cibles**, tu n'as rien à changer. Certains excellents joueurs l'utilisent, mais avec une courbe qu'ils ont réglée eux-mêmes et ne touchent plus.
- **Après l'avoir désactivée, donne-toi quelques jours.** Au début, tout te semblera trop lent ou trop rapide.
