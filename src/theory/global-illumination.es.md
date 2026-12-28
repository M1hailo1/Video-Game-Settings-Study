## Qué es

En el mundo real la luz no se detiene al chocar con una pared. La pared absorbe una parte y el resto rebota, e ilumina el suelo, el techo y todo lo que hay cerca. Por eso ves una habitación entera aunque el sol solo llegue a un rincón.

La luz rebotada lleva también el **color** de la superficie de la que viene. Acerca un papel blanco a una pared roja y el papel se vuelve rojizo. En la demo le pasa lo mismo al busto que hay junto a la pared.

**Iluminación global** (GI) es el nombre común de las técnicas que calculan esa luz rebotada.

## Cómo funciona

Un juego calcula con facilidad la **luz directa**: comprueba si hay algo entre un punto y el sol. La **luz rebotada** es mucho más difícil, porque llega a cada punto desde todas las direcciones, y cada superficie de la que viene está iluminada a su vez por otra cosa.

### Sin iluminación global

Los juegos antiguos sumaban a las sombras la misma luz gris en todas partes, llamada luz **ambiental**. Sin ella, todo lo que no recibe sol sería completamente negro. La imagen queda entonces plana: el espacio debajo de una mesa es tan claro como el centro de la habitación. Elige «Desactivado» y tapa el agujero del techo. El sol se ha ido, pero las sombras son tan claras como antes.

### Luz precalculada

Si los edificios y el sol no se mueven, la luz rebotada se puede calcular una vez, mientras se hace el juego. El resultado se guarda en un **mapa de luz**, una imagen que se coloca sobre las superficies como una textura. Calcular un nivel grande puede llevar horas, pero después el juego solo lee la imagen terminada.

El defecto es evidente: la imagen no cambia. Elige «Precalculada» y luego cambia el color de la pared o tapa el agujero. La luz que rebotó antes sigue en la escena, aunque su fuente ya no esté.

### Sondas

Las **sondas de luz** son puntos repartidos por el espacio. Cada una recuerda cuánta luz le llega y desde qué lado. Una superficie situada entre ellas toma la media de las más cercanas.

En la demo cada sonda envía 32 rayos por fotograma, así que sigue todos los cambios. Las sondas están a casi dos metros unas de otras, por lo que se les escapan las cosas pequeñas: desaparece la sombra suave bajo las piedras y los sacos de arena. A veces la luz también «se filtra» a través de una pared fina, porque la sonda más cercana está al otro lado.

Los juegos suelen usar sondas para iluminar a los personajes también en niveles con luz precalculada, porque no se puede calcular de antemano un mapa de luz para algo que se mueve.

### Trazado de rayos

Aquí la luz se busca para **cada píxel**. Desde el punto que ves sale un rayo en una dirección al azar y, cuando choca con algo, lee lo iluminado que está ese sitio. Un solo rayo da una imagen con mucho grano, así que el resultado se promedia con fotogramas anteriores y píxeles vecinos.

Por eso la luz tarda un momento en asentarse después de cambiar algo. En los juegos reales existe ese mismo pequeño retraso.

### Número de rebotes

La luz puede rebotar más de una vez. El primer rebote es el que más cambia la imagen. Cada uno de los siguientes aporta menos, porque las superficies absorben una parte cada vez. Pasa de 1 a 4 y mira el techo y los rincones más alejados.

Como muchos juegos, la demo se ahorra trabajo guardando el brillo de las superficies de un fotograma a otro. Un rayo que choca con una pared lee el valor guardado en vez de seguir rebotando.

## Cómo lo llaman los juegos

- **Lumen** es el sistema de Unreal Engine 5. Combina rayos con la luz guardada en las superficies y también puede usar el hardware de trazado de rayos.
- **RTXGI** es el sistema de NVIDIA, cuyo método original es una rejilla de sondas que se actualiza con rayos.
- **SSGI** usa solo lo que hay en la pantalla. Es rápido, pero la luz desaparece cuando su fuente sale de la imagen, igual que en los reflejos SSR.
- **Iluminación global por trazado de rayos** es el nombre más común en los menús. _Metro Exodus_ la tenía ya en 2019, y su _Enhanced Edition_ de 2021 solo funciona en tarjetas con trazado de rayos. Por eso nuestra demo transcurre en un metro.

Muchos juegos no tienen un ajuste aparte. Entonces la GI va incluida en la calidad de la iluminación, de las sombras o del trazado de rayos.

## Coste de rendimiento

- **Luz precalculada:** casi gratis para la tarjeta gráfica. Los mapas de luz ocupan memoria y espacio en disco.
- **Sondas:** medio. Depende del número de sondas y de rayos, no de la resolución de la pantalla.
- **Trazado de rayos:** alto, y crece con la resolución. A menudo está entre los ajustes más caros de un juego.

Nuestra estación es pequeña, así que quizá aquí no notes diferencia de velocidad. En un juego de mundo abierto es grande.

## Cuándo usarla

- **En juegos de un jugador** la GI vale más que la mayoría de los demás ajustes, porque cambia toda la imagen y no solo detalles pequeños.
- **Si te faltan fotogramas,** baja antes la GI un nivel. La diferencia entre el nivel más alto y el medio suele ser pequeña, y lo que se gana es mucho.
- **Con trazado de rayos,** activa también el escalado, porque una resolución más baja significa además menos rayos.
- **En juegos competitivos** elige el nivel más bajo. Solo comprueba si aclara u oscurece las sombras, porque eso puede influir en lo bien que ves a los rivales.
- **Si la luz va con retraso o parpadea** tras un cambio brusco, se debe al promediado y no es una avería. Un nivel más alto suele reducirlo.
