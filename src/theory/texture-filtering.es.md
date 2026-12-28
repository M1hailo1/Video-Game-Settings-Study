## Qué es

Casi todas las superficies de un juego son formas 3D planas envueltas en una imagen, llamada **textura**. Una textura es una cuadrícula de cuadraditos de color, igual que una pantalla es una cuadrícula de píxeles. Para distinguirlos, los cuadraditos de una textura se llaman **téxeles**.

Los téxeles y los píxeles de la pantalla casi nunca coinciden. De cerca, un téxel puede cubrir decenas de píxeles. De lejos, un píxel puede cubrir cientos de téxeles. El **filtrado de texturas** decide qué color recibe un píxel en los dos casos. El más difícil es una superficie vista **muy de lado**, como una carretera, un suelo o una pared que se aleja de ti. Ahí la textura está aplastada mucho más en una dirección que en la otra.

Un mal filtrado se nota en texturas a bloques de cerca, en un ruido que parpadea a lo lejos o en una carretera que se vuelve una mancha borrosa a pocos metros de ti. El ajuste suele llamarse **Filtrado de texturas** o **Filtrado anisotrópico (AF)**, con opciones como Bilineal, Trilineal, 2x, 4x, 8x y 16x.

## Cómo funciona

El **filtrado de punto (vecino más cercano)** es el método más sencillo: cada píxel toma el color del téxel más cercano a su centro. De cerca eso da bloques grandes de bordes duros. A lo lejos, donde un píxel cubre muchos téxeles, elige uno casi al azar. Al moverte, en cada fotograma gana un téxel distinto, así que los patrones finos parpadean y hormiguean. Es el aliasing de las texturas, el mismo problema que el anti-aliasing arregla en los bordes.

Los **mipmaps** resuelven el problema de la distancia. Antes de que empiece el juego, cada textura recibe una cadena de copias más pequeñas, cada una con la mitad del ancho y del alto de la anterior (1024, 512, 256 y así hasta 1×1 téxel). Cada copia es una media de la mayor. Para cada píxel, la GPU elige la copia cuyos téxeles tienen más o menos el tamaño del píxel, así que una sola muestra ya contiene la media de todo lo que cubre. La cadena entera ocupa solo un tercio más de memoria que la textura sola.

El **filtrado bilineal** mezcla los 4 téxeles más cercanos al centro del píxel, según su distancia, así que las texturas cercanas se ven suaves y no a bloques. Pero lee de **un solo** mipmap a la vez. Donde la GPU cambia a la copia siguiente, más pequeña, hay una línea visible en el suelo en la que la textura se vuelve de golpe más borrosa. Activa «Colores de mipmaps» en la demo para ver esas bandas.

El **filtrado trilineal** hace una mezcla bilineal en los dos mipmaps más cercanos y luego mezcla los dos resultados. Las líneas duras se convierten en una transición suave. Cuesta 8 lecturas de téxeles en vez de 4, casi gratis en las GPU modernas.

Los dos comparten una debilidad. Un mipmap encoge la textura por igual en las dos direcciones, pero una carretera vista muy de lado está aplastada sobre todo a lo largo. De lejos, un píxel puede cubrir 1 téxel a lo ancho y 16 a lo largo de la carretera. Para evitar el parpadeo, la GPU tiene que elegir el mipmap para el lado **más largo**, así que la textura también se emborrona a lo ancho, donde no hacía falta. Por eso la carretera lejana se convierte en una mancha.

El **filtrado anisotrópico** (AF) lo arregla. «Anisotrópico» significa «no igual en todas las direcciones». En lugar de una muestra borrosa, la GPU toma varias más nítidas repartidas en la dirección en que la superficie se aleja de ti. **2x, 4x, 8x y 16x** es el número máximo de muestras por píxel, es decir, lo aplastada que puede estar una superficie y seguir viéndose nítida. La GPU solo toma las que necesita cada píxel: una pared de frente recibe una, y un tramo lejano de carretera, las 16. En la vista de colores de la demo, AF conserva mucho más lejos el nivel de mipmap más nítido (rojo).

## Coste de rendimiento

| Filtro    | Lecturas de téxeles por píxel | Aspecto                                                   |
| --------- | ----------------------------- | --------------------------------------------------------- |
| Punto     | 1                             | bloques de cerca, ruido que parpadea a lo lejos           |
| Bilineal  | 4                             | suave, pero con bandas visibles donde cambian los mipmaps |
| Trilineal | 8                             | suave, sin bandas, el suelo lejano es borroso             |
| AF 2x-16x | hasta 8 × 16 = 128            | nítido incluso muy de lado                                |

Las cifras asustan, pero las unidades de texturas están entre las partes más rápidas de una GPU, y la mayoría de los píxeles necesita muchas menos muestras que el máximo. En cualquier tarjeta gráfica de los últimos diez años o más, la diferencia entre trilineal y AF 16x suele ser de un 1 o 2% de los FPS, o nada en absoluto. Mira el tiempo por fotograma en la demo mientras cambias de filtro. Además, a diferencia de la **calidad** de texturas, el filtrado no necesita memoria de vídeo extra.

La principal excepción son las gráficas integradas y los PC portátiles de mano que comparten una memoria lenta con el procesador. Ahí AF puede costar unos fotogramas. Incluso entonces, 4x da la mayor parte del beneficio.

## Cuándo usarlo

- **Ponlo en 16x** y olvídate. Es la gran mejora más barata en casi cualquier juego, sobre todo en los de carreras, los de mundo abierto y los que tienen carreteras, suelos o terrenos largos.
- **En equipos modestos o de mano**, usa **4x u 8x** antes de bajar otra cosa. Pasa a trilineal solo si de verdad cuenta cada fotograma.
- **No uses nunca el filtrado de punto**, salvo que el juego sea de pixel art hecho a propósito para verse a bloques.
- **Si el ajuste del propio juego se ve mal** (algunos todavía salen con un AF bajo), puedes forzar 16x en el panel de control de NVIDIA, AMD o Intel. Funciona en la mayoría de los juegos de DirectX 11 y anteriores, pero los de DirectX 12 y Vulkan a menudo lo ignoran.
