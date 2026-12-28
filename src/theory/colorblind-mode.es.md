## Qué es

A los juegos les encanta hablar con colores: tu equipo es verde, el enemigo es rojo, un círculo verde te cura y uno rojo te hace daño. Para una persona **daltónica**, algunos de esos colores se ven casi iguales, y el mensaje se pierde.

Un **modo para daltónicos** cambia la imagen para que los colores importantes vuelvan a distinguirse bien. Según el juego, es un filtro sobre toda la pantalla, otro conjunto de colores para equipos y objetos, o formas e iconos adicionales.

No es un problema raro. Alrededor de **1 de cada 12 hombres y 1 de cada 200 mujeres** de ascendencia del norte de Europa tiene alguna forma de daltonismo; en la mayoría de las demás poblaciones la proporción es menor. En una partida de diez jugadores es bastante probable que al menos uno vea los colores de otra manera. Muy pocos ven solo en blanco y negro. La mayoría ve muchos colores, solo que menos que los demás.

## Cómo funciona

El ojo ve el color con tres tipos de células llamadas **conos**. Cada tipo es más sensible a una parte distinta de la luz, más o menos roja, verde y azul, y el cerebro compara sus señales. Si falta un tipo, se pierde parte de esa comparación, y los colores que solo se diferencian en esa parte se ven iguales.

| Tipo         | Conos afectados | Qué se confunde                                | Frecuencia              |
| ------------ | --------------- | ---------------------------------------------- | ----------------------- |
| Protanopia   | Rojos           | Rojo, verde y marrón; el rojo se ve más oscuro | Cerca del 1% de hombres |
| Deuteranopia | Verdes          | Rojo, verde y naranja; azul y morado           | Cerca del 1% de hombres |
| Tritanopia   | Azules          | Azul y verde; amarillo y rosa                  | Muy poco frecuente      |

Los nombres que acaban en **-anopia** significan que los conos faltan. Los que acaban en **-anomalía** significan que funcionan, pero con la sensibilidad desplazada. Esa forma más leve es mucho más común: solo la deuteranomalía afecta a cerca del 5% de los hombres. El control de intensidad de la demo cubre todo lo que hay en medio.

Los juegos ayudan de tres maneras, y puedes probarlas todas en la demo:

- **Filtro sobre toda la imagen.** El juego calcula qué parte de cada color no puede ver el jugador y la traslada a colores que sí ve. Al rojo que se perdería, por ejemplo, le añade algo de azul. Un desarrollador puede añadirlo rápido a un juego terminado, pero también cambia el cielo, la hierba y la piel de la gente. Y como los colores disponibles son limitados, arreglar una pareja puede estropear otra.
- **Colores nuevos para lo que importa.** El juego cambia solo los colores que tienen un significado. Lo habitual es azul y naranja, porque siguen siendo distintos en los dos tipos de daltonismo rojo-verde. Los mejores juegos te dejan elegir cada color.
- **Formas, iconos y texto.** Un aspa sobre un enemigo, un signo más en la zona de curación, estrellas para los objetos raros. El significado ya no depende del color, así que funciona con cualquier tipo de visión, y también en una pantalla mala o a pleno sol.

Esto es lo distintos que se ven un compañero y un enemigo en la demo. Por debajo de 10, los dos colores son casi iguales:

| Ojos         | Sin ayuda | Filtro | Colores nuevos |
| ------------ | --------- | ------ | -------------- |
| Protanopia   | 20        | 20     | 32             |
| Deuteranopia | 6         | 13     | 40             |
| Tritanopia   | 34        | 27     | 38             |

El filtro ayuda con la deuteranopia, pero los colores nuevos ayudan mucho más. Con la tritanopia el rojo y el verde nunca fueron el problema, así que ahí el filtro incluso los acerca un poco. Su tarea es otra pareja: el botín verde y el azul, que pasa de 13 a 19.

**El brillo también importa.** Dos colores con distinto brillo se pueden distinguir aunque su tono parezca el mismo. Por eso los colores nuevos de la demo combinan tonos claros y oscuros. También es una buena prueba para cualquier diseño: si se entiende en blanco y negro, le funcionará a todo el mundo.

**La demo es una aproximación.** Usa un modelo conocido del daltonismo (Machado, Oliveira y Fernandes, 2009). Los ojos reales varían de una persona a otra, y las pantallas también. Muestra cómo es el problema, pero no es una prueba médica.

## Coste de rendimiento

Ninguno que puedas notar. Un filtro es un cálculo corto por píxel al final del fotograma. Los colores nuevos y los iconos no cuestan nada, porque el juego dibuja lo mismo con otro color u otra forma.

## Cuándo usarlo

- **Si eres una persona daltónica,** empieza por el modo de tu tipo. Si no sabes cuál es, pruébalos todos en un sitio donde se vean los dos equipos y quédate con el que más los diferencie.
- **Si el juego te deja elegir los colores,** usa eso en vez de un filtro. Escoge uno claro y uno oscuro que distingas de un vistazo.
- **Activa las formas, los iconos y los contornos de los enemigos** siempre que existan. Ayudan sea cual sea tu tipo.
- **Si el filtro tiene un control de intensidad,** empieza bajo. Demasiado vuelve rara toda la imagen sin ayudar más.
- **Si tu juego no tiene un modo así,** Windows trae sus propios filtros en Configuración → Accesibilidad → Filtros de color. Cambian todo lo que hay en pantalla, aunque algunos juegos en pantalla completa exclusiva pueden ignorarlos.
- **Incluso con visión normal,** otro color para los enemigos puede ayudar. Muchos jugadores lo cambian a amarillo o morado solo porque destaca más sobre el mapa.
