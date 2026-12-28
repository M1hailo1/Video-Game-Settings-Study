## Qué es

Las películas y las fotos antiguas nunca son perfectamente lisas. Mira de cerca un cielo gris y verás motas finas que bailan de un fotograma a otro. Eso es el **grano de película**: la película está cubierta de cristales diminutos que reaccionan a la luz y que, tras el revelado, forman la imagen. Cuanto más sensible es la película, más grueso es el grano, y por eso las escenas nocturnas son las que más tienen.

La imagen de un juego no tiene película, así que sale perfectamente limpia. El ajuste de **Grano de película** le añade encima un ruido en movimiento para que parezca grabada con una cámara. Los que más lo usan son los juegos de terror, los de guerra y los que imitan películas antiguas.

En el menú es Activado/Desactivado o un control de intensidad. También puede llamarse **Grano** o **Ruido**.

## Cómo funciona

Es un **efecto de posprocesado**, uno de los más sencillos que hay:

1. Para cada píxel, el juego toma un número al azar entre -1 y 1. Algunos juegos lo calculan y otros lo leen de una pequeña textura de ruido ya preparada que se repite por la pantalla.
2. Multiplica ese número por la **intensidad** y lo suma al color del píxel. Unos píxeles se aclaran un poco, otros se oscurecen, y de media el brillo sigue igual.
3. Un momento después hace lo mismo con números nuevos, así que el ruido se mueve.

Se aplica al final del todo, después del **mapeo de tonos**, cuando la imagen ya tiene sus colores definitivos. Si no, otros efectos, como el bloom o la nitidez, recogerían el ruido como si formara parte de la escena.

Unos cuantos detalles deciden si parece cine o una mala señal de televisión:

- **Brillo.** En la película real, el grano se nota más en los tonos oscuros y medios y casi desaparece en el blanco puro. La demo hace lo mismo: compara la ventana y la puerta bajo la lupa.
- **Tamaño.** Un grano de un píxel es muy fino, y en una pantalla 4K casi invisible. Uno más grande se ve mejor, pero resulta más tosco y esconde más detalle. Por eso las versiones mejores ligan el tamaño del grano al de la pantalla y no a los píxeles.
- **Movimiento.** El cine se proyecta a 24 fotogramas por segundo, así que su grano cambia 24 veces por segundo. Si un juego lo cambia en cada fotograma a 144 FPS, tu ojo promedia varios patrones en uno y el mismo grano parece más débil. Y si no se mueve nada, la imagen parece vista a través de una ventana sucia.
- **Color.** Un ruido igual para el rojo, el verde y el azul solo cambia el brillo y recuerda a la película en blanco y negro. Un ruido distinto para cada color da motas de colores, como una foto de móvil hecha a oscuras.

### También puede esconder un defecto

Las pantallas suelen mostrar 256 niveles de cada color. En un cielo oscuro o en la niebla no bastan para una transición suave, así que se ven franjas anchas, llamadas **banding**. Un poco de ruido rompe los bordes de las franjas y la transición vuelve a parecer suave. Este truco se llama **dithering**. Muchos juegos usan siempre una versión muy débil, incluso con el grano desactivado.

## Coste de rendimiento

Prácticamente ninguno. Es un número al azar y una suma por píxel, sin imágenes extra y, como mucho, con una textura de ruido diminuta. No verás diferencia en los FPS.

Pero hay un coste en otro sitio. Si **retransmites o grabas** tu partida, el grano da mucho trabajo a la compresión de vídeo: cada fotograma está lleno de detalle aleatorio nuevo que no se puede predecir a partir del anterior. Con la misma tasa de bits el vídeo se ve peor, con bloques más visibles. A los métodos de escalado como DLSS y FSR tampoco les gusta el ruido, y por eso el grano debe añadirse después de ellos.

## Cuándo usarlo

- **Es cuestión de gustos.** No cambia ni el rendimiento ni lo que pasa en el juego, así que prueba los dos y quédate con el que más te guste.
- **Déjalo activado** en juegos lentos, oscuros y con atmósfera si disfrutas del aire de cine. Los artistas a menudo cuentan con él, y hace que las superficies muy limpias parezcan menos artificiales.
- **Desactívalo** si quieres una imagen limpia y nítida, o si el parpadeo te cansa la vista.
- **En juegos competitivos** desactívalo. Ruido en movimiento en la oscuridad es justo lo que no quieres donde podría haber un enemigo.
- **Desactívalo cuando retransmitas** o grabes, porque el vídeo se verá mejor con la misma tasa de bits.
- **Si ves franjas en un cielo oscuro**, un nivel bajo de grano puede ayudar.
