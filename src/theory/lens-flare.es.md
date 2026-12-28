## Qué es

Apunta una cámara al sol y en la foto aparecen cosas que no están ahí: rayos alrededor del sol, un anillo pálido y una hilera de círculos de colores que cruza la imagen. Eso es el **destello de lente**. El objetivo de una cámara está hecho de varias piezas de vidrio, y en cada superficie rebota un poco de luz. Con escenas normales no lo notas, pero con una luz muy fuerte la parte rebotada se hace visible.

Tus ojos no ven esos círculos cuando miras al sol. Aun así, los hemos visto en tantas películas y fotos que nos dicen «esta luz es fuerte de verdad». Los juegos los dibujan por lo mismo que el bloom: una pantalla no puede deslumbrarte, así que imita lo que le pasa a una cámara deslumbrada.

En el menú se llama **Destello de lente** o **Lens Flare**, normalmente solo con Activado y Desactivado. A veces forma parte de **Efectos de lente** o de **Posprocesado**.

## Cómo funciona

Los círculos, llamados **fantasmas**, están siempre en una línea recta que va desde la luz, pasa por el centro de la pantalla y sigue hasta el otro lado. Por eso se deslizan en sentido contrario cuando giras la cámara. Los juegos tienen dos formas de dibujarlos, y la demo tiene las dos.

### Sprites

Es la forma más antigua y todavía la más común:

1. Un artista marca las luces que deben tener destello, como el sol o los faros, y prepara imágenes pequeñas: un resplandor, rayos, un anillo, círculos.
2. En cada fotograma, el juego calcula dónde está la luz en la pantalla y coloca las imágenes a lo largo de la línea que pasa por el centro.
3. Las imágenes se **suman** a la escena, así que solo la aclaran y nunca tapan nada.
4. El juego tiene que comprobar si la luz se ve siquiera. La demo prueba 24 puntos de la superficie de la luz contra la **profundidad** de la escena. Si un árbol tapa la mitad, el destello es la mitad de fuerte. Sin esta comprobación, el destello atravesaría las paredes, algo que pasaba de verdad en algunos juegos antiguos.

El artista controla por completo el aspecto, pero una luz que nadie ha marcado no tiene destello.

### De la imagen

La forma más nueva no sabe nada de luces, solo conoce la imagen terminada:

1. Conserva solo los píxeles más brillantes que el blanco (como hace el bloom), en una copia más pequeña de la imagen.
2. Dibuja esa copia varias veces, volteada y escalada alrededor del centro de la pantalla, cada vez con otro color. Cada punto brillante cae solo en la línea correcta.
3. Desenfoca el resultado y lo suma a la imagen.

No hay nada que marcar, y lo que está tapado no produce destello, porque no está en la imagen. Pero toda cosa brillante tiene el suyo, aunque no lo quieras, y una luz justo fuera de la pantalla no tiene ninguno.

### Clásico y de cine

El estilo **clásico** copia un objetivo de fotos normal. **De cine** copia los objetivos **anamórficos**, que comprimen una imagen ancha en una película más estrecha. Su destello es una larga franja horizontal, normalmente azul. A partir de la imagen se consigue desenfocando las partes brillantes solo hacia la izquierda y la derecha, en varios pasos que llegan cada vez más lejos.

## Coste de rendimiento

Muy pequeño. La demo dibuja como mucho 33 imágenes pequeñas para tres luces, o de 5 a 6 pasadas extra, cuatro o cinco de ellas a un cuarto del ancho y del alto de la pantalla. En una tarjeta gráfica normal cuesta medir la diferencia.

Solo puede notarse en escenas con decenas de luces marcadas, cuando muchas imágenes grandes y transparentes se tapan entre sí, o en los raros juegos que simulan el recorrido de la luz por un objetivo real.

## Cuándo usarlo

- **En juegos lentos y bonitos** déjalo activado si te gusta el aire de cine. Conducir hacia una puesta de sol resulta más cálido e intenso con él.
- **En juegos competitivos** desactívalo. Un destello esconde parte de la imagen justo cuando miras hacia la luz, y ese es un sitio favorito de los enemigos para atacar.
- **Desactívalo si te molesta** ver por los ojos de un personaje y encontrarte aun así con efectos de cámara. A muchos les parece raro, ya que los ojos no tienen un objetivo así.
- **No lo quites por rendimiento**, no ganarás prácticamente nada.
- **Si las luces fuertes siguen siendo excesivas** sin él, mira también el bloom, que suele ser otro ajuste.
