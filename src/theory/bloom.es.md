## Qué es

Cuando miras una luz muy fuerte, como una farola de noche o el sol reflejado en un coche, no parece un punto nítido. Parece resplandecer, con un halo suave que se extiende por la oscuridad. Ocurre porque los objetivos de las cámaras y tus ojos no son perfectos: dispersan un poco de la luz que les llega, y con una fuente muy brillante ese poco ya se ve.

Una pantalla no puede hacer que una luz deslumbre de verdad. Su blanco más brillante es el mismo para una lámpara, una hoja de papel y una pared blanca. El **bloom** imita ese resplandor para decirles a tus ojos «esto brilla mucho más que todo lo demás». Es lo que hace que los letreros de neón, los hechizos, las explosiones y las puestas de sol parezcan brillar.

El ajuste suele llamarse **Bloom**, solo con Activado y Desactivado o con niveles como Bajo y Alto. Algunos juegos tienen además un control de **Intensidad del bloom**, o lo esconden en un ajuste general de **Posprocesado**.

## Cómo funciona

El bloom es un **efecto de posprocesado**: se aplica a la imagen terminada, cuando la escena 3D ya está dibujada. Por eso es sencillo e igual para todos los objetos.

Para saber qué es «demasiado brillante», el juego dibuja primero la escena en **HDR** (alto rango dinámico). La imagen se guarda en una textura con más precisión, capaz de contener valores por encima de 1, el blanco más brillante de una pantalla. Una pared iluminada puede dar 0,5, una bombilla 8 y el sol 50. Solo al final se comprime la imagen a lo que la pantalla puede mostrar (se llama **mapeo de tonos**), pero el bloom usa los valores reales de antes.

1. **Selección de lo brillante.** Todo píxel cuyo brillo esté por debajo del **umbral** se vuelve negro. Solo quedan las fuentes de luz y los reflejos más fuertes. La vista «Solo resplandor» de la demo muestra lo que queda tras los pasos siguientes.
2. **Desenfoque.** Las partes brillantes se desenfocan. Un objetivo real reparte la luz por una zona muy amplia, así que un solo desenfoque no basta. La imagen se reduce varias veces, cada copia a la mitad de la anterior, y se desenfoca cada una. Desenfocar una copia pequeña es barato, y al volver a estirarla cubre una zona amplia.
3. **Combinación.** Se suman las copias desenfocadas. El **radio** decide cuánto pesan las copias grandes y muy borrosas frente a las pequeñas y ceñidas, así que fija hasta dónde llega el resplandor.
4. **Suma final.** El resplandor se suma a la imagen original, multiplicado por la **intensidad**.

Lo que más importa es el **umbral**. De 1 en adelante solo resplandece lo que de verdad brilla más que el blanco. Por debajo de 1 empiezan a hacerlo también las superficies iluminadas normales, y toda la imagen toma un aire brumoso, de ensueño, que algunos juegos buscan a propósito (y otros por accidente). La opción 0,3 de la demo lo muestra.

## Coste de rendimiento

El bloom es barato comparado con la mayoría de los ajustes gráficos. La selección y los desenfoques son pasadas sencillas a pantalla completa, y como el desenfoque trabaja con copias a media resolución o menos, la mayoría tiene muy pocos píxeles. En la demo, todos los pasos del bloom suman 13 pasadas extra por fotograma, pero solo la primera llega siquiera a la mitad del tamaño de la pantalla.

También gasta poca memoria de vídeo: unos pocos megabytes para las copias desenfocadas (la demo muestra la cifra exacta para tu ventana). La imagen HDR que necesita ya la usan los juegos modernos para la iluminación, así que quitar el bloom no ahorra esa memoria.

Solo se encarece con resoluciones muy altas o con versiones más elaboradas. Algunos juegos simulan un objetivo real con mucha más precisión (con un gran **bloom por convolución** que usa la forma real del diafragma), y eso puede costar bastante más. En un juego típico, sin embargo, la diferencia entre tenerlo o no es de un pequeño porcentaje de los FPS como mucho.

## Cuándo usarlo

- **Déjalo activado** en el nivel con el que se diseñó el juego. Los artistas iluminan las escenas contando con el bloom, y sin él las luces fuertes pueden verse planas y apagadas.
- **Quítalo o bájalo** si te molesta el resplandor o si deja la imagen lavada o borrosa. Es sobre todo cuestión de gustos, no de rendimiento.
- **En juegos competitivos** muchos lo quitan, porque un resplandor fuerte de los disparos, las explosiones o el sol puede esconder a los enemigos que están delante.
- **No lo quites para ganar fotogramas**: se gana poco. Baja antes las sombras, la resolución o efectos como la niebla volumétrica.
