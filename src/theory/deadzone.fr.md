## Ce que c'est

Un stick analogique devrait revenir exactement au milieu quand tu le lâches. En pratique, il ne le fait jamais. Les ressorts ne sont pas parfaits, et après des mois de jeu, le stick s'arrête un peu sur le côté. Le jeu ne peut pas distinguer cela d'une légère pression du pouce, la caméra se met donc à tourner toute seule ou le personnage marche sans toi. Cela s'appelle le **stick drift** (dérive du stick).

La **zone morte** (dead zone) est une petite zone autour du milieu du stick où le jeu ignore tout mouvement. Si le stick repose dedans, rien ne se passe. Le jeu ne réagit que lorsque tu le pousses au-delà du bord.

Le réglage est en général un curseur, souvent séparé pour le stick gauche (déplacement) et le droit (caméra). Une petite zone te donne plus de précision, mais la dérive peut se voir. Une grande cache même un stick très usé, mais il faut pousser plus loin avant qu'il se passe quelque chose.

## Comment ça marche

La manette donne la position de chaque stick sous forme de deux nombres, gauche–droite et haut–bas, de -100 % à 100 %. Le jeu les fait passer par la zone morte avant de s'en servir.

**La forme.** Il y a deux façons courantes de décider ce qui compte comme « près du milieu » :

- **Ronde (radiale).** Le jeu mesure à quelle distance du milieu est le stick, dans n'importe quelle direction. Toutes se comportent de la même façon. C'est le meilleur choix pour viser.
- **Par axe (axiale).** Chaque direction est vérifiée séparément : si le stick n'est que légèrement en haut ou en bas, cette partie est ignorée. La zone ressemble à une croix. Une poussée presque horizontale devient parfaitement horizontale, les mouvements un peu penchés **collent donc aux axes**. C'est utile quand tu veux marcher droit, mais gênant quand tu suis une cible en diagonale. Observe la traînée turquoise de la démo pendant que le stick fait un cercle.

**Ce qui se passe au bord.** Avec une zone de 25 %, la première inclinaison que le jeu remarque est de 25 %. S'il utilisait simplement ce nombre, la caméra sauterait de l'arrêt directement au quart de sa vitesse, et une visée lente et fine serait impossible. Les bons jeux **remettent donc à l'échelle** ce qu'il reste : le bord de la zone devient 0 % et l'inclinaison complète reste 100 %. Le graphique de la démo montre la différence : une ligne qui part de zéro, ou une ligne avec un saut.

**Zone morte extérieure.** Certains jeux ont une seconde zone tout au bout. Un stick usé n'atteint peut-être jamais 100 %, tout ce qui dépasse environ 95 % compte donc comme une inclinaison complète. Sinon, tu ne pourrais jamais tourner ou courir à pleine vitesse. La démo ne la montre pas.

**Pourquoi les sticks dérivent.** La plupart des manettes lisent le stick avec de petits capteurs où un contact glisse sur une piste résistive (des **potentiomètres**). La piste s'use et la poussière y entre, la mesure s'éloigne donc du milieu. Les sticks plus récents à **effet Hall** ou **TMR** mesurent le champ d'un aimant sans aucun contact, rien ne s'y use donc de cette façon. Il leur faut quand même une petite zone morte, car le ressort n'est pas parfait non plus.

**La démo** utilise trois sticks inventés qui reposent à 3 %, 12 % et 22 % du milieu. Le pouce simulé lâche le stick, le pousse un peu, l'incline presque à l'horizontale puis fait un cercle. Si tu branches une vraie manette et bouges son stick droit, la démo le lit directement : tu peux donc voir où repose le tien.

## Coût en performances

Aucun. Ce sont quelques calculs par image sur deux nombres.

Elle peut pourtant changer la vitesse **ressentie** du jeu. Avec une grande zone morte, ton pouce a besoin d'un instant de plus pour en sortir, chaque mouvement commence donc un peu plus tard.

## Quand l'utiliser

- **Trouve la plus petite valeur sans dérive.** Lâche le stick et baisse la zone morte jusqu'à ce que la caméra bouge toute seule, puis remonte de 2 ou 3 %. C'est la meilleure valeur pour ta manette.
- **Manette neuve :** 5 à 10 % suffisent en général.
- **Manette plus ancienne :** 10 à 20 %. S'il t'en faut plus de 25 % environ, il est temps de nettoyer, réparer ou remplacer le stick.
- **Jeux de tir :** garde la zone du stick droit aussi petite que possible. Viser est fait de minuscules mouvements, et ce sont exactement ceux qu'une zone morte supprime.
- **Stick gauche :** elle peut être plus grande, car marcher demande moins de précision que viser.
- **Revérifie-la tous les quelques mois.** Les sticks s'usent lentement, une valeur qui convenait l'an dernier peut ne plus suffire aujourd'hui.
