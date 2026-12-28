## Qué es

En el mundo real, la luz sale de una lámpara, rebota por la habitación y al final llega a tu ojo. El **trazado de rayos** (ray tracing) hace lo mismo en un juego, solo que al revés: sigue rayos desde la cámara hacia la escena, comprueba con qué chocan y calcula cuánta luz llega allí.

Seguir solo los rayos que acaban en tu ojo ahorra una cantidad enorme de trabajo, porque la mayor parte de la luz de una habitación nunca te alcanza.

Los juegos normalmente no lo trazan todo. Dibujan la imagen de la forma clásica y usan rayos solo donde a la forma clásica le cuesta:

- **Sombras** nítidas junto al objeto y más suaves a lo lejos.
- **Reflejos** que muestran el entorno real, incluidas las cosas que están fuera de la imagen.
- **Luz rebotada** (iluminación global), con la que una pared roja tiñe el suelo de al lado.

Cuando los rayos se encargan de toda la iluminación, se llama **path tracing**.

## Cómo funciona

Sin trazado de rayos, los juegos usan la **rasterización**: cada objeto está hecho de triángulos, y la tarjeta gráfica calcula muy deprisa qué píxeles cubre cada uno. Es rapidísimo, pero mientras se dibuja un triángulo no se sabe nada del resto de la escena. Las sombras, los reflejos y la luz rebotada dependen justamente del resto de la escena, así que hay que fingirlos:

| Efecto       | Truco clásico                                        | Qué lo delata                                                 |
| ------------ | ---------------------------------------------------- | ------------------------------------------------------------- |
| Sombras      | Un mapa de sombras: la escena vista desde la lámpara | Los bordes son igual de nítidos en todas partes               |
| Reflejos     | Una imagen de la sala tomada de antemano             | Falta lo que se mueve y todo está fuera de sitio              |
| Luz rebotada | La misma luz tenue sumada en todas partes            | Los rincones y la parte de abajo de los objetos quedan planos |

Desactiva el trazado de rayos en la demo y mira el espejo de la pared. Muestra un trozo de esa imagen tomada de antemano, no lo que de verdad tiene delante. La bola amarilla nunca aparece en él.

Con trazado de rayos, cada cosa tiene sus propios rayos:

- **Rayo de sombra:** va de la superficie a un punto al azar de la lámpara. Si hay algo en medio, ese punto no da luz. Una lámpara grande puede estar tapada solo en parte, y de ahí vienen los bordes suaves. Cambia el tamaño de la lámpara en la demo para verlo.
- **Rayo de reflejo:** rebota en una superficie brillante y muestra aquello con lo que choca. En una superficie rugosa los rayos se dispersan un poco, así que el reflejo es borroso. Compara la bola plateada y la dorada.
- **Rayo de rebote:** sale de una superficie mate en una dirección al azar y recoge la luz de donde caiga. En la demo rebota hasta tres veces.

**El ruido.** Una superficie real recibe luz de innumerables direcciones, pero un juego solo puede permitirse unos pocos rayos por píxel. Cada píxel obtiene una respuesta al azar un poco distinta, así que la imagen tiene grano. Con el doble de rayos no hay la mitad de grano: para reducir el ruido a la mitad necesitas **cuatro veces** más rayos.

**La reducción de ruido** (denoiser) lo resuelve mucho más barato. Mezcla cada fotograma con los anteriores y luego promedia los píxeles vecinos que pertenecen a la misma superficie. Desactívala en la demo para ver lo que dan de verdad los rayos. Pero tiene un precio: necesita un momento para ponerse al día. Las sombras de lo que se mueve pueden ir por detrás, y los detalles finos de los reflejos se suavizan. DLSS Ray Reconstruction es una reducción de ruido de este tipo que usa una red neuronal.

**Hardware especial.** La escena de un juego tiene millones de triángulos, y comprobar un rayo contra cada uno sería eterno. Por eso los triángulos se meten en cajas dentro de cajas mayores (un **BVH**). Si un rayo no toca la caja grande, se puede saltar todo lo que contiene. Las tarjetas compatibles con el trazado de rayos tienen unidades especiales justo para esto. La demo no las usa, porque los navegadores no dan acceso a ellas. Le basta con que la sala tenga solo 14 formas sencillas.

**La demo** usa tres niveles, y cada uno se suma al anterior:

| Nivel        | Usa rayos para              | Rayos por píxel (media) |
| ------------ | --------------------------- | ----------------------- |
| Bajo         | Sombras                     | Unos 1,4                |
| Alto         | Sombras y reflejos          | Unos 1,7                |
| Path tracing | Sombras, reflejos y rebotes | Unos 5                  |

Con 8 muestras por píxel, el path tracing necesita más de 30. En los juegos los nombres de los niveles significan cosas distintas, así que «Alto» en uno puede incluir algo que otro reserva para «Ultra».

## Coste de rendimiento

Muy alto. Suele ser la opción más cara del menú.

- **Solo reflejos o solo sombras:** a menudo entre un 20 y un 40% menos de FPS.
- **Varios efectos juntos:** los FPS pueden caer a la mitad.
- **Path tracing:** a menudo solo queda una cuarta parte de los FPS originales o menos, así que casi siempre se usa con escalado y generación de fotogramas.

Son cifras aproximadas, porque la diferencia entre juegos y tarjetas es enorme. El coste crece con el número de píxeles, así que el trazado de rayos es mucho más llevadero en 1080p que en 4K. También gasta memoria de vídeo extra para las cajas de los triángulos, a menudo alrededor de 1 GB o más, y da más trabajo al procesador.

La demo es una sala pequeña, así que una tarjeta potente ni notará la diferencia entre niveles. Ahí el contador de rayos del panel es mejor medida que los FPS.

## Cuándo usarlo

- **Los juegos tranquilos y vistosos de un jugador** son los que más ganan: tienes tiempo de mirar alrededor y los FPS no son críticos.
- **Juegos competitivos:** déjalo desactivado. Más FPS y menos retraso de entrada ayudan más que unos reflejos mejores.
- **Activa antes el escalado** (DLSS, FSR o XeSS). Con menos píxeles que trazar, el trazado de rayos se vuelve mucho más asequible.
- **Si no puedes permitírtelo todo,** elige según la escena. Los reflejos destacan en ciudades mojadas e interiores con cristal, y la luz rebotada, en habitaciones y bosques. Las sombras suelen ser lo que menos se nota.
- **Sin una tarjeta compatible,** no lo fuerces. Algunos juegos hacen entonces el mismo trabajo con shaders normales, que es muy lento.
- **Compara antes de decidir.** En algunos juegos la diferencia es evidente, y en otros los trucos clásicos son tan buenos que pierdes la mitad de los FPS por algo que no notarás jugando.
