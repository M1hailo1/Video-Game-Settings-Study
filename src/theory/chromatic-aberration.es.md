## Qué es

Mira una foto hecha con un objetivo barato y amplía una esquina. El marco blanco de una ventana contra una pared oscura tiene un borde rojo fino en un lado y uno azul en el otro. Eso es la **aberración cromática**, también llamada **franjas de color**. Para los fotógrafos es un defecto, y pagan mucho por objetivos que lo evitan.

Los juegos hacen lo contrario: una imagen generada no tiene objetivo, así que no tiene franjas, y el juego las añade a propósito. La idea es que hemos visto tantas películas y fotos que los pequeños defectos ópticos hacen que una imagen parezca «filmada» y no generada. Los que más la usan son los juegos de terror y los de estética sucia o de ciencia ficción.

En el menú suele llamarse **Aberración cromática**, solo con Activado y Desactivado. Algunos juegos tienen un control de intensidad, y otros la esconden en **Efectos de lente** o **Posprocesado**, junto a efectos como la viñeta y el grano de película.

## Cómo funciona

El vidrio desvía la luz, y desvía la azul un poco más que la roja. Así es también como un prisma forma un arcoíris. Por eso un objetivo sencillo no puede enfocar todos los colores en el mismo sitio: la imagen roja acaba siendo un poquito mayor o menor que la azul. En el centro las dos coinciden. Cuanto más lejos del centro, más se separan, y por eso las franjas crecen hacia las esquinas.

El juego copia solo ese resultado. La aberración cromática es un **efecto de posprocesado**, un shader que se aplica a la imagen terminada:

1. Para cada píxel, calcula la dirección y la distancia respecto al centro de la pantalla.
2. Lee la parte **roja** del color en un punto algo más alejado, la **verde** en el propio píxel y la **azul** en un punto algo más cercano al centro.
3. Junta las tres partes en un color. Donde todo alrededor es del mismo color, no cambia nada. En un borde, el rojo y el azul vienen de lados distintos y aparece una franja de color.

En la demo el desplazamiento crece con el **cuadrado** de la distancia, así que casi toda la pantalla queda limpia: a medio camino de la esquina es solo una cuarta parte del total. Los números bajo las opciones lo muestran para las esquinas, el centro y el punto bajo la lupa.

### Tres colores o un arcoíris

Con una lectura por color, un efecto fuerte se descompone en tres copias visibles de cada borde. La luz real no está hecha de tres colores, sino de un espectro continuo, así que las versiones mejores toman más lecturas a lo largo de la misma línea (16 en la demo) y dan a cada una un color, del rojo al azul pasando por el verde. El resultado es una estela suave de arcoíris. Con un efecto sutil casi no se distinguen.

### Toda la pantalla a la vez

La opción «Toda la pantalla» desplaza los colores lo mismo en todas partes. Ningún objetivo normal hace eso, pero es un truco habitual para momentos especiales: recibir un golpe, ir borracho o envenenado, o mirar un monitor roto o un holograma. Hace que todo cueste más de leer, incluido el centro exacto de la pantalla, y por eso los juegos lo usan un momento y no todo el tiempo.

## Coste de rendimiento

Casi nada. El efecto es una pasada por la pantalla con 3 lecturas por píxel, e incluso 16 lecturas son poco trabajo para cualquier tarjeta gráfica de los últimos diez años. No necesita memoria de vídeo digna de mención, y muchos motores lo meten en la misma pasada que la viñeta, el grano y el mapeo de tonos. Quitarlo no te dará más fotogramas que puedas notar.

El precio de verdad es la **nitidez**. Los colores de un píxel vienen de sitios distintos, así que los detalles finos cerca de los bordes de la pantalla se emborronan, y lo que más sufre son el texto y las líneas finas. Puedes verlo en la lupa: sin el efecto el borde es un escalón limpio, con él se reparte entre varios píxeles. Eso también va en contra de ajustes que pagas con rendimiento, como una resolución alta y un buen anti-aliasing.

## Cuándo usarla

- **Quítala** si quieres la imagen más nítida. Es uno de los primeros ajustes que muchos jugadores desactivan, y solo pierdes el aire de cine.
- **En juegos competitivos** mantenla quitada. Los enemigos suelen aparecer primero cerca del borde de la pantalla, justo donde más emborrona el efecto.
- **En juegos lentos y con atmósfera** dale una oportunidad. Cuando es sutil suma ambiente, y los artistas planearon la imagen con ella.
- **Quítala si la imagen se ve borrosa** y no sabes por qué, o si te duele la cabeza o se te cansa la vista. Junto con el desenfoque de movimiento, el grano y la profundidad de campo, es una sospechosa habitual.
- **Si hay un control**, basta un valor pequeño. Si notas las franjas mientras juegas, es demasiado.
