## Qué es

Los juegos modernos a menudo se ven un poco blandos. El anti-aliasing que mezcla varios fotogramas (TAA) emborrona los detalles finos, y el escalado dibuja el juego a menor resolución y lo estira. La **nitidez** intenta devolver la definición: los bordes se aclaran y el texto, las hojas y los ladrillos destacan más.

Es importante saber lo que no puede hacer. No recupera los detalles perdidos. Solo aumenta las diferencias entre píxeles vecinos, y tu ojo lo interpreta como una imagen más nítida. Si las letras de un cartel se han fundido en una mancha gris, obtendrás una mancha con más contraste.

En el menú se llama **Nitidez** o **Sharpening**, casi siempre como un control de 0 a 100. También puedes encontrarla como **FidelityFX CAS**, dentro de las opciones de DLSS y FSR, o en el controlador de la tarjeta gráfica, donde funciona en cualquier juego.

## Cómo funciona

Es un **efecto de posprocesado** que compara cada píxel con sus vecinos. Si es más claro que ellos, se vuelve aún más claro, y si es más oscuro, aún más oscuro. Donde todos los píxeles son iguales no pasa nada.

### Nitidez simple

La receta clásica tiene un nombre curioso, **máscara de desenfoque** (unsharp mask), porque usa una imagen borrosa para conseguir una más nítida:

1. Calcula una versión ligeramente borrosa: para cada píxel, la media de él mismo y los 8 que lo rodean.
2. La resta del original. Lo que queda es justo lo que destruyó el desenfoque: los bordes y los detalles finos.
3. Suma esa diferencia al original, multiplicada por la **intensidad**.

La vista «Solo el cambio» de la demo muestra esa diferencia: gris es donde no cambia nada, y los píxeles más claros y más oscuros son los que la nitidez modifica.

El problema es que empuja los bordes fuertes tanto como los débiles, aunque no lo necesiten. A su alrededor aparecen contornos claros y oscuros, llamados **halos** (o **ringing**). Elige «Simple» y «Alto» y mira las letras con la lupa.

### Nitidez adaptativa

**CAS** (Contrast Adaptive Sharpening), que AMD publicó en 2019 para que lo usara cualquiera, comprueba primero lo grande que es ya la diferencia alrededor de un píxel. Para cada uno busca el vecino más oscuro y el más claro y calcula cuánto margen queda hasta el negro y el blanco:

- Con poco contraste, como en los ladrillos o la tela, hay mucho margen, así que afila mucho.
- En un borde fuerte, como letras negras sobre papel blanco, casi no hay margen, así que apenas lo toca.

De ese modo los detalles tenues salen a la luz y los bordes se quedan sin halos. En la versión de la demo solo necesita 5 lecturas por píxel, menos que la nitidez simple. Este método, o uno parecido, está hoy en la mayoría de los juegos.

## Coste de rendimiento

Muy pequeño. Es una pasada por la pantalla con entre 5 y 9 lecturas por píxel y sin memoria extra apreciable. En cualquier tarjeta gráfica reciente es una pequeña fracción de milisegundo.

Por eso es tan popular junto con el **escalado**: dibujar al 67% de la resolución en cada dirección supone menos de la mitad de los píxeles, y la nitidez devuelve casi gratis parte de la impresión de definición. En la demo, pon la imagen de origen al 67% y compárala con el 100%.

También tiene efectos secundarios. Lo afila todo, incluidos el ruido, el grano de película y los bordes dentados, así que una imagen mala puede volverse aún más inquieta, sobre todo en movimiento.

## Cuándo usarla

- **Con escalado o TAA** actívala en un valor bajo o medio. Para eso está hecha.
- **A resolución nativa y sin TAA** casi nunca la necesitas, la imagen ya es nítida.
- **Vigila los halos.** Si ves contornos claros alrededor de objetos oscuros, o si las hojas y la hierba parpadean mientras andas, bájala.
- **No la apliques dos veces.** Si el juego, el escalador y el controlador de la tarjeta afilan la imagen a la vez, el resultado es áspero. Deja solo uno.
- **En juegos competitivos** muchos la suben, porque los enemigos lejanos destacan mejor sobre el fondo.
- **Junto con el grano de película** es mejor elegir uno, ya que la nitidez refuerza el ruido si se aplica después del grano.
