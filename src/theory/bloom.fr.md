## Ce que c'est

Quand tu regardes une lumière très vive, comme un lampadaire la nuit ou le soleil qui se reflète sur une voiture, elle ne ressemble pas à un point net. Elle semble rayonner, avec un halo doux qui s'étend dans l'obscurité. Cela vient du fait que les lentilles des appareils photo et de tes yeux ne sont pas parfaites : elles dispersent un peu de la lumière qui les touche, et avec une source très vive, ce petit peu suffit pour être visible.

Un écran ne peut pas rendre une lumière vraiment aveuglante. Son blanc le plus lumineux est le même pour une lampe, une feuille de papier et un mur blanc. Le **bloom** imite cette lueur pour dire à tes yeux « ceci est bien plus lumineux que tout le reste ». C'est grâce à lui que les enseignes au néon, les sorts, les explosions et les couchers de soleil semblent briller.

Le réglage s'appelle en général **Bloom**, soit simplement Activé/Désactivé, soit avec des niveaux comme Faible et Élevé. Certains jeux ont aussi un curseur **Intensité du bloom**, ou le cachent dans un réglage général de **Post-traitement**.

## Comment ça marche

Le bloom est un effet de **post-traitement** : il s'applique à l'image finie, quand la scène 3D est déjà dessinée. C'est ce qui le rend simple et identique pour tous les objets de la scène.

Pour savoir ce qui est « trop lumineux », le jeu dessine d'abord la scène en **HDR** (high dynamic range). L'image est gardée dans une texture plus précise, qui peut contenir des valeurs supérieures à 1, le blanc le plus lumineux qu'un écran puisse montrer. Un mur éclairé peut donner 0,5, une ampoule 8 et le soleil 50. C'est seulement tout à la fin que l'image est comprimée dans ce que l'écran peut montrer (cela s'appelle le **tone mapping**), mais le bloom utilise les vraies valeurs d'avant.

1. **Sélection des zones claires.** Chaque pixel dont la luminosité est sous le **seuil** devient noir. Il ne reste que les sources de lumière et les reflets les plus vifs. La vue « Lueur seule » de la démo montre ce qu'il en reste après les étapes suivantes.
2. **Flou.** Les zones claires sont floutées. Un vrai objectif étale la lumière très largement, un seul flou ne suffit donc pas. L'image est réduite plusieurs fois, chaque copie faisant la moitié de la précédente, et chacune est floutée. Flouter une petite copie est bon marché et couvre une grande zone une fois qu'elle est étirée.
3. **Assemblage.** Les copies floutées sont additionnées. Le **rayon** décide du poids des grandes copies très floues par rapport aux petites, plus serrées, et donc jusqu'où la lueur s'étend.
4. **Ajout.** La lueur est ajoutée par-dessus l'image d'origine, multipliée par l'**intensité**.

Le **seuil** compte le plus. À 1 ou plus, seules les choses vraiment plus lumineuses que le blanc brillent. Sous 1, les surfaces normalement éclairées commencent aussi à briller, et toute l'image prend un aspect voilé et rêveur, que certains jeux recherchent (et que d'autres ont par accident). L'option 0,3 de la démo le montre.

## Coût en performances

Le bloom est bon marché par rapport à la plupart des réglages graphiques. La sélection et le flou sont de simples passes sur l'écran, et comme le flou travaille sur des copies de la moitié de la résolution ou moins, la plupart ont très peu de pixels. Dans la démo, toutes les étapes ensemble font 13 passes de plus par image, mais seule la première fait même la moitié de la taille de l'écran.

Il demande aussi peu de mémoire vidéo : quelques mégaoctets pour les copies floutées (la démo montre le nombre exact pour ta fenêtre). L'image HDR dont il a besoin sert de toute façon à l'éclairage dans les jeux modernes, désactiver le bloom n'économise donc pas cette mémoire.

Le bloom ne devient plus cher qu'en très haute résolution ou dans des versions plus élaborées. Certains jeux simulent un vrai objectif bien plus précisément (avec un grand **bloom par convolution** qui utilise la forme réelle du diaphragme), ce qui peut coûter nettement plus. Dans un jeu typique, pourtant, la différence entre activé et désactivé est au plus de quelques pour cent des FPS.

## Quand l'utiliser

- **Laisse-le activé**, au niveau prévu par le jeu. Les artistes éclairent les scènes en pensant au bloom, et sans lui les lumières vives peuvent paraître plates et ternes.
- **Désactive-le ou baisse-le** si la lueur te gêne ou rend l'image délavée ou floue. C'est surtout une question de goût, pas de performances.
- **Dans les jeux compétitifs**, beaucoup le désactivent, car une forte lueur de tirs, d'explosions ou du soleil peut cacher un ennemi placé devant.
- **Ne le désactive pas pour gagner des FPS** : le gain est petit. Baisse d'abord les ombres, la résolution ou des effets comme le brouillard volumétrique.
