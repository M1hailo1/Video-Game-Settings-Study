## Qué es

Una cámara de cine no hace una foto instantánea. Su obturador permanece abierto un momento, a menudo la mitad de cada fotograma, y todo lo que se mueve durante ese tiempo deja una estela en la imagen. A 24 fotogramas por segundo, esas estelas son lo que hace que el cine parezca fluido: tu ojo une los fotogramas borrosos en un movimiento continuo.

Un juego dibuja cada fotograma como un instante perfecto y congelado. Sin ayuda, un objeto rápido simplemente salta de una posición nítida a la siguiente. El **desenfoque de movimiento** recupera a propósito la estela de la cámara: lo que cruza la pantalla deprisa se estira a lo largo del camino que ha recorrido desde el último fotograma.

El ajuste suele llamarse **Desenfoque de movimiento** o **Motion Blur**, con Activado/Desactivado, varios niveles o un control de intensidad. Algunos juegos lo dividen en **desenfoque de cámara** (al girar la vista) y **desenfoque por objeto** (en personajes, coches y ruedas en movimiento).

## Cómo funciona

Los juegos modernos desenfocan cada píxel exactamente según cómo se ha movido, con un **búfer de velocidad** (también llamado **vectores de movimiento**):

1. **Velocidad.** Además de la imagen normal, el juego dibuja la escena otra vez en una segunda textura. En lugar de colores, cada píxel guarda cuánto se ha movido por la pantalla desde el último fotograma. Para saberlo, el juego conserva la posición de la cámara y de cada objeto en el fotograma anterior y las compara con las actuales. La vista «Vectores de movimiento» de la demo muestra esta textura: el color es la dirección y el brillo, la velocidad.
2. **Cuadros.** La pantalla se divide en cuadros pequeños (de 64 × 64 píxeles en la demo), y el juego busca en cada uno su movimiento más rápido. Después cada cuadro mira también a sus vecinos. Sin este paso, un coche en marcha solo se desenfocaría dentro de su propio contorno, porque la carretera de detrás no se mueve. Con él, los píxeles de carretera junto al coche saben que pasa algo rápido y extienden el coche sobre ellos.
3. **Desenfoque.** Cada píxel lee la imagen varias veces a lo largo de ese movimiento (las **muestras**) y promedia lo que encuentra. Cada lectura pesa según su profundidad y su velocidad, para que un fondo quieto no manche un objeto rápido que está delante.

La **intensidad** funciona como el obturador de una cámara: 100% extiende todo el camino que recorrió un objeto durante el fotograma y 50%, solo la mitad. Si hay pocas muestras para un desenfoque largo, se ven copias sueltas del objeto en vez de una estela suave, y por eso los niveles más altos suelen subir las dos cosas.

Como el desenfoque sigue el movimiento _entre dos fotogramas_, depende de los FPS. A 30 FPS un objeto se mueve por fotograma el doble que a 60, así que la estela es el doble de larga. A 144 FPS apenas se ve. Prueba la opción «30 FPS» de la demo.

Los juegos antiguos solían tener solo **desenfoque de cámara**, que calcula el movimiento de cada píxel únicamente a partir de la profundidad y del movimiento de la cámara. Es más barato, pero los objetos en movimiento no se desenfocan (o lo hacen mal) cuando la cámara los sigue. Por eso los juegos de carreras fueron de los primeros en usar el desenfoque por objeto: el coche sigue nítido mientras se desenfocan sus ruedas y el mundo a su alrededor.

## Coste de rendimiento

El desenfoque de movimiento es un efecto de **posprocesado** bastante barato, pero no gratis. La escena tiene que dibujarse también en el búfer de velocidad (en muchos motores ocurre de todos modos, porque **TAA** y **escaladores** como DLSS y FSR necesitan los mismos vectores de movimiento). Después vienen las pequeñas pasadas de los cuadros y el desenfoque final, en el que cada píxel lee la imagen 2 × muestras veces. En la demo, Alto (16 muestras) supone unas 35 lecturas de textura por píxel, y las texturas extra ocupan unos megabytes de memoria de vídeo.

En un juego típico cuesta un pequeño porcentaje de los FPS. Los píxeles que no se mueven se saltan el desenfoque por completo, así que una imagen quieta no cuesta casi nada.

## Cuándo usarlo

- **Actívalo a 30 FPS.** En consolas y PC lentos hace mucho más llevadero un movimiento a trompicones. Para eso se inventó.
- **Con muchos FPS, déjalo bajo o desactivado.** A partir de 120 FPS el movimiento ya es fluido, y el desenfoque solo quita detalle.
- **Desactívalo en juegos competitivos.** Cuando giras deprisa, esconde justo lo que intentas ver.
- **Desactívalo si te marea.** Un desenfoque de cámara fuerte es una causa habitual de mareo en los juegos. Si el juego separa el de cámara y el de objetos, quedarte solo con el de objetos es un buen término medio.
- **No lo quites solo por los fotogramas.** Se gana poco. Quítalo porque no te gusta cómo se ve, no por rendimiento.
