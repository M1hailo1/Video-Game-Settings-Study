## Qué es

En el aire limpio solo ves la luz cuando choca con algo. Cuando hay niebla, humo o polvo, parte de la luz rebota por el camino en las partículas diminutas y llega a tu ojo. Entonces ves el propio **haz**: unos faros en la niebla o el sol por la ventana de una habitación con polvo.

La **iluminación volumétrica** calcula esa luz en el aire. El nombre viene de que no ilumina solo las superficies, sino también el volumen que hay entre ellas.

## Cómo funciona

### Niebla simple

El método más antiguo solo mira la distancia: cuanto más lejos está algo, más color de niebla recibe. Es casi gratis e ideal para esconder la lejanía. Pero esa niebla no sabe dónde están las luces, así que no tiene haces. Compara «Niebla simple» con «Alto» y fíjate en la lámpara.

### Paso a paso

Para la niebla volumétrica, el juego envía un rayo por cada píxel y avanza por él desde la cámara hasta la primera superficie. Se llama **ray marching**. En cada punto del camino pregunta:

1. ¿Cuánta niebla hay aquí?
2. ¿Qué luces llegan a este punto y cuáles están tapadas?
3. ¿Cuánta de esa luz va hacia la cámara?

La suma de todos los puntos es la luz que atrapa la niebla. Al mismo tiempo, la niebla **esconde** lo que tiene detrás, así que las cosas lejanas se desvanecen.

### Sombras en el aire

La segunda pregunta es la razón de que los haces parezcan reales. La respuesta se lee del **mapa de sombras**, el mismo que crea las sombras en el suelo. Por eso los postes y la criatura nocturna dejan franjas oscuras en la niebla iluminada. La luz de la luna de la demo parece un haz solo porque pasa entre las casas y a través del andamio.

### Dispersión frontal

Las gotitas de niebla no dispersan la luz por igual en todas las direcciones. La mayor parte sigue casi en la misma. Por eso unos faros en la niebla te deslumbran cuando apuntan hacia ti, mientras que el haz de tu propia lámpara es mucho más débil. Sube «Dispersión frontal» y luego gira la cámara hacia los faros y en sentido contrario.

### Franjas, ruido y desenfoque

Con pocos pasos, todos los píxeles comprueban las mismas distancias y se ven **franjas** en la niebla. Elige 8 pasos y «Nada» para disimular las franjas.

El truco es que cada píxel empiece en un punto ligeramente distinto. Las franjas se convierten entonces en **ruido**, y el ruido se elimina con facilidad promediando los píxeles vecinos. Solo se promedian los que están a una distancia parecida, para que la niebla no se derrame por los bordes. Muchos juegos usan además fotogramas anteriores, y por eso a veces la niebla deja una estela detrás de una luz rápida.

### Menor resolución

La niebla no tiene detalles nítidos, así que suele calcularse a la mitad o a un cuarto de la resolución y luego se amplía. La mitad del ancho y la mitad del alto son cuatro veces menos píxeles y cuatro veces menos trabajo. El precio se ve en los objetos finos delante de un haz.

## Cómo lo llaman los juegos

- **Iluminación volumétrica**, **Niebla volumétrica** o simplemente **Volumétricos** son los nombres más comunes.
- **God Rays** y **Light Shafts** (rayos de luz) suelen ser haces de luz solar. En los juegos antiguos a menudo son solo un efecto sobre la imagen: los píxeles claros se extienden desde el sol hacia los bordes. En cuanto el sol sale de la imagen, los haces desaparecen.
- **Niebla con froxels** es como lo hacen muchos motores modernos. El espacio delante de la cámara se divide en una rejilla 3D, la luz se calcula una vez por celda y los píxeles solo leen la rejilla.

## Coste de rendimiento

De medio a alto para la tarjeta gráfica. Depende de:

- **el número de pasos:** el doble de pasos es el doble de trabajo
- **la resolución de la niebla,** y por eso es la principal diferencia entre los niveles de calidad
- **el número de luces con sombras:** cada una se comprueba en cada punto

En la demo, «Bajo» comprueba dieciséis veces menos puntos que «Alto». El número de puntos por fotograma está al final del panel.

## Cuándo usarla

- **En juegos de terror y con mucha atmósfera** déjala activada. Ahí la niebla y la luz forman parte de la historia.
- **Si te faltan fotogramas,** ponla en bajo o medio antes de quitarla. Los haces se quedan y te ahorras la mayor parte del coste.
- **En juegos competitivos** elige el nivel más bajo: los haces y el humo pueden esconder a un rival. Por eso algunos juegos no te dejan quitar la niebla del todo, para que nadie tenga ventaja.
- **Si ves grano o parpadeos en la niebla,** se debe a que hay pocos pasos. Un nivel más alto lo reduce.
