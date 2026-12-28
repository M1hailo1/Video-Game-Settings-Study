## Qué es

Las sombras les dicen a tus ojos dónde están las cosas. Sin ellas, un personaje parece flotar sobre el suelo y cuesta calcular a qué distancia está una caja o una cornisa. También marcan el ambiente de una escena: un sol bajo de tarde con sombras largas se ve muy distinto del mediodía.

En la realidad, la luz simplemente no llega a los sitios que quedan detrás de un objeto. Un juego no puede seguir cada rayo de luz en tiempo real, así que usa un truco para averiguar qué puntos «ve» el sol. La **calidad de sombras** decide lo detallado que es ese truco. Los niveles bajos dan bordes dentados y a bloques que hormiguean cuando se mueven el sol o la cámara. Los altos dan bordes limpios, nítidos o suavemente difuminados.

El ajuste suele llamarse **Calidad de sombras**, con opciones de Bajo a Ultra. Algunos juegos lo dividen en varios, como **Resolución de sombras**, **Sombras suaves** y **Distancia de sombras**.

## Cómo funciona

Casi todos los juegos usan **mapas de sombras** (shadow mapping), una técnica que dibuja la escena dos veces.

1. **Desde la luz.** El juego pone una cámara donde está el sol y dibuja la escena desde allí. No guarda colores, solo a qué distancia está la superficie más cercana en cada píxel. Esa imagen de distancias es el **mapa de sombras**, una textura de, por ejemplo, 2048×2048 píxeles. Sus píxeles se llaman **téxeles**, como los de cualquier textura.
2. **Desde tu cámara.** Al dibujar la imagen normal, el juego calcula dónde caería cada punto de la pantalla en el mapa de sombras. Si allí el mapa guarda una superficie más cercana, hay algo entre el punto y el sol, así que el punto está en sombra.

El **tamaño del mapa** es el número más importante. El mapa se estira sobre toda la zona que necesita sombras, así que cada téxel cubre un trozo de suelo. En la demo, un mapa de 512 sobre una zona de 50 m da téxeles de unos 10 cm de ancho, y una sombra no puede tener detalles más pequeños que eso. Los bordes se convierten en escaleras y los objetos finos, como los listones de la pérgola, se rompen o desaparecen. Cada paso (512, 1024, 2048, 4096) reduce a la mitad el tamaño del téxel, y el panel muestra cuántos centímetros cubre uno.

La **distancia de las sombras** juega en contra del tamaño del mapa. Los mismos téxeles repartidos por una zona mayor son téxeles más grandes y sombras más borrosas. Más allá de esa distancia los objetos no tienen sombra, y por eso a veces las sombras «aparecen de golpe» cuando te acercas. Los juegos lo resuelven con **mapas de sombras en cascada**: varios mapas, uno nítido para la zona junto a la cámara y otros mayores y más toscos para lo lejano. Los niveles bajos suelen usar menos cascadas y menos distancia.

El **filtrado** decide cómo es el borde de la sombra:

- **Duro**: una lectura por píxel, así que un punto está o totalmente iluminado o totalmente en sombra. Se ve el borde cuadrado de cada téxel.
- **PCF (percentage-closer filtering)**: varias lecturas alrededor del punto, promediadas. Un punto que está medio en sombra recibe la mitad de la luz, y eso convierte los escalones en una transición corta.
- **Suave**: la misma idea con las lecturas repartidas por una zona mayor. El difuminado esconde bien la baja resolución y se parece más a un sol real, cuyas sombras se suavizan cuanto más lejos están del objeto. Algunos juegos van más allá con **PCSS** o **sombras que se endurecen al contacto**, nítidas donde el objeto toca el suelo y suaves más lejos, como en la realidad.

Los mapas de sombras tienen otro defecto típico, el **acné de sombras**: una superficie que se da sombra a sí misma por error con un patrón de rayas, porque su propia profundidad en el mapa de baja resolución está ligeramente desviada. Los juegos separan la comparación un poquito de la superficie (un _bias_) para esconderlo. Si se pasan, las sombras se despegan de los objetos y parece que flotan (_peter-panning_).

## Coste de rendimiento

Las sombras son uno de los ajustes más caros, por dos razones.

**Cada luz que proyecta sombras dibuja otra vez la escena.** El sol con 4 cascadas son 4 dibujados extra de toda la geometría en cada fotograma. Una lámpara que alumbra en todas las direcciones necesita 6 (uno por cada cara de un cubo). Eso cuesta tiempo de GPU, pero también de procesador, porque hay que volver a enviar cada objeto a la GPU. Por eso una distancia de sombras más corta ayuda incluso cuando el que limita es el procesador, por ejemplo en grandes mundos abiertos llenos de objetos.

**El mapa de sombras necesita memoria de vídeo.** En la demo, cada téxel ocupa 4 bytes:

| Nivel | Tamaño del mapa | Memoria | Un téxel con 25 m de distancia | Filtrado |
| ----- | --------------- | ------- | ------------------------------ | -------- |
| Bajo  | 512×512         | 1 MB    | 9,8 cm                         | duro     |
| Medio | 1024×1024       | 4 MB    | 4,9 cm                         | PCF      |
| Alto  | 2048×2048       | 16 MB   | 2,4 cm                         | PCF      |
| Ultra | 4096×4096       | 64 MB   | 1,2 cm                         | suave    |

Cada paso duplica la nitidez pero cuesta 4 veces más memoria, y un juego tiene un mapa así por cada cascada y para muchas luces. El filtrado suave añade encima más lecturas por píxel. Los juegos reales reparten estos números de otra manera, pero el patrón es el mismo: pasar de Ultra a Alto suele devolver bastantes fotogramas, mientras que la diferencia cuesta verla.

## Cuándo usarlo

- **Alto suele ser el punto justo.** Ultra añade sobre todo una nitidez que solo ves parado y buscándola.
- **Baja pronto las sombras** cuando necesites más fotogramas, antes que la resolución o la calidad de texturas. Medio sigue viéndose bien en la mayoría de los juegos, sobre todo con filtrado suave.
- **Baja la distancia de las sombras** (si el juego la tiene) cuando limite el procesador en juegos de mundo abierto.
- **No quites las sombras** en juegos competitivos solo por los fotogramas. Una sombra tras una esquina puede delatar a un enemigo antes de que lo veas. Algunos juegos eliminan en Bajo las sombras de la hierba y de los objetos pequeños, y eso puede ayudarte a ver a jugadores tumbados en la hierba, así que merece la pena probar las dos cosas.
- **Suaves o nítidas** es en parte cuestión de gustos. Las suaves parecen más naturales y esconden una baja resolución, las nítidas muestran más detalle.
