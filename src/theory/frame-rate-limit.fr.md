## Ce que c'est

Sans limite, la carte graphique produit autant d'images qu'elle peut. Dès que l'une est finie, elle commence la suivante, même si ton moniteur ne montrera jamais la plupart d'entre elles. La carte travaille alors à pleine puissance tout le temps, chauffe, et ses ventilateurs deviennent bruyants.

Une **limite d'images par seconde** (FPS cap) fixe le nombre maximal d'images que le jeu peut produire. Si une image est prête en avance, la carte se repose jusqu'au moment de la suivante.

Demander moins d'images paraît étrange, mais une limite rend souvent un jeu **plus agréable**. 60 FPS stables peuvent sembler plus fluides qu'un nombre qui saute sans cesse entre 60 et 110.

## Comment ça marche

Le jeu divise une seconde par la limite pour savoir combien de temps une image doit durer :

| Limite  | Temps par image |
| ------- | --------------- |
| 30 FPS  | 33,3 ms         |
| 60 FPS  | 16,7 ms         |
| 120 FPS | 8,3 ms          |
| 144 FPS | 6,9 ms          |
| 240 FPS | 4,2 ms          |

Si la limite est 60 et qu'une image est finie après 10 ms, le jeu attend les 6,7 ms restantes. Si l'image demande 20 ms, il n'y a rien à attendre. Une limite ne peut que ralentir le jeu, jamais l'accélérer : placée plus haut que ce que ta carte atteint, elle ne fait donc rien.

**La régularité des images** (frame pacing). La fluidité ne dépend pas seulement du nombre d'images, mais aussi de la régularité de leur arrivée. Le graphique de la démo montre combien de temps chaque image a pris. Sans limite, la ligne saute, car chaque vue est un peu plus facile ou plus difficile à dessiner. Avec une limite que la carte tient toujours, la ligne est plate.

**Le 1 % le plus lent** (1% low). La moyenne cache les courts ralentissements. C'est pourquoi les tests montrent aussi les FPS pendant le 1 % des images les plus lentes. Plus il est proche de la moyenne, plus le jeu est stable. Une bonne limite rapproche les deux nombres.

**Où fixer la limite :**

- **Dans le jeu.** C'est en général le meilleur choix, car le jeu peut attendre avant de lire ta souris et ton clavier, la latence reste donc basse.
- **Dans le pilote graphique** ou un programme séparé. Cela marche avec presque tous les jeux, mais ajoute souvent un peu de latence.

**Une limite n'est pas la V-Sync.** La V-Sync aligne les images sur les rafraîchissements du moniteur. Une limite ne fait que compter le temps, elle ne supprime donc pas les déchirures à elle seule.

**La démo** simule la carte graphique. Sa consommation et sa température sont des nombres inventés mais réalistes, pas des mesures de ton ordinateur, et le compteur de FPS dans le coin est celui de la page web, pas du jeu sur le moniteur. Le trajet dure 8 secondes : un champ ouvert, puis une forêt qui demande presque deux fois plus de travail. Ton vrai moniteur ne peut pas montrer plus que sa propre fréquence, tu ne verras donc pas de différence entre 60 et 144 sur un moniteur 60 Hz.

## Coût en performances

La limite elle-même ne coûte rien et épargne à la carte un travail que tu ne verrais pas. Moins de travail veut dire moins d'énergie, moins de chaleur et des ventilateurs plus silencieux. Sur un ordinateur portable, la batterie dure aussi plus longtemps.

Une limite basse a pourtant son prix. À 30 FPS, chaque image reste 33 ms à l'écran, les mouvements rapides semblent donc hachés et le jeu réagit plus tard à tes actions.

Quand la carte est **occupée à 100 %**, le travail peut s'accumuler devant elle, et la latence augmente. Une limite un peu sous ce que la carte peut atteindre lui laisse de la marge, le jeu peut donc réagir plus vite même avec moins de FPS.

## Quand l'utiliser

- **Pars de ton moniteur.** Dépasser largement sa fréquence n'a guère de sens, sauf dans les jeux compétitifs.
- **Moniteur avec G-Sync, FreeSync ou VRR :** fixe la limite environ 3 à 5 FPS sous la fréquence, par exemple 140 sur un moniteur 144 Hz. Le jeu ne dépasse ainsi jamais ce que le moniteur peut suivre.
- **FPS qui sautent beaucoup :** regarde les FPS les plus bas dans les passages exigeants et fixe la limite tout près.
- **Sans VRR, choisis un nombre qui divise la fréquence :** 30 ou 60 à 60 Hz, 48 ou 72 à 144 Hz. Sinon, certaines images restent plus longtemps que d'autres à l'écran.
- **Portable sur batterie :** une limite de 30 à 60 FPS change beaucoup la chaleur et l'autonomie.
- **Jeux de tir compétitifs :** une limite haute ou aucune. Plus d'images veut dire moins de latence, même au-dessus de la fréquence du moniteur.
- **Menus :** si les ventilateurs s'emballent dans le menu principal, le jeu dessine peut-être une image simple des centaines de fois par seconde. Une limite règle cela.
