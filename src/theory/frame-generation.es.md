## Qué es

La **generación de fotogramas** añade fotogramas inventados entre los que el juego ha dibujado de verdad. El juego dibuja 60 por segundo, la tarjeta gráfica añade uno entre cada dos y la pantalla muestra 120. El movimiento parece más fluido, pero el juego en sí no va más rápido.

En el menú la encontrarás como **DLSS Frame Generation** (NVIDIA), **FSR Frame Generation** (AMD) o **XeSS Frame Generation** (Intel). Al lado a veces hay un multiplicador:

| Multiplicador | Fotogramas generados entre dos reales | Con 60 FPS reales | Parte de imágenes inventadas |
| ------------- | ------------------------------------- | ----------------- | ---------------------------- |
| 2x            | 1                                     | 120               | 50%                          |
| 3x            | 2                                     | 180               | 67%                          |
| 4x            | 3                                     | 240               | 75%                          |

## Cómo funciona

### Dos fotogramas y el camino entre ellos

Si la tarjeta solo mezclara dos imágenes, lo verías todo doble y medio transparente. Por eso tiene que saber **adónde iba cada cosa**:

1. **El juego dibuja dos fotogramas reales.** Con cada uno entrega también los **vectores de movimiento**: cuánto se ha movido cada píxel desde el fotograma anterior. El escalado usa los mismos datos.
2. **Los vectores se llevan a la mitad.** Si un poste se ha movido 20 píxeles, en el fotograma intermedio debería estar en el décimo.
3. **Se toman colores de los dos fotogramas.** Cada píxel sigue su vector hacia atrás, hasta el fotograma antiguo, y hacia delante, hasta el nuevo, y se mezclan los dos colores.
4. **Se rellenan los huecos.** Al avanzar, el coche destapa un trozo de carretera que solo se ve en uno de los dos fotogramas. En los bordes de la pantalla también hay cosas que no están en los dos. Ahí la tarjeta tiene que adivinar.

### Dónde falla

Pon la demo en pausa y recorre las imágenes una a una. Los errores están siempre en los mismos sitios:

- **Las ruedas.** Un vector es una línea recta y una rueda gira en círculo. Si da media vuelta entre dos fotogramas, el camino recto pasa justo por su centro y la rueda se deshace.
- **Las sombras.** El vector dice cómo se mueve la **carretera**, no la sombra que hay encima. Así que la sombra del coche se va hacia atrás con el asfalto y aparece dos veces.
- **Los bordes de lo que se mueve**, donde se destapa el fondo.
- **La interfaz del juego.** Si el velocímetro ya está en la imagen, la tarjeta cree que está pintado en la hierba de detrás y lo arrastra. Por eso los buenos juegos añaden la interfaz **después** de la generación.

Cuantos más fotogramas reales hay, menos se mueve todo entre ellos y menores son los errores. Compara 15 y 60 FPS en la demo.

### Dónde entra la IA

DLSS no depende solo de los vectores del juego. También compara las dos imágenes y busca el movimiento en ellas (_flujo óptico_), así que puede seguir sombras y reflejos. Después, una **red neuronal** decide en qué datos confiar. FSR 3 también usa flujo óptico, pero con reglas escritas a mano, mientras que las versiones más nuevas de FSR y XeSS usan también una red.

### Por qué la respuesta no es más rápida

Un fotograma intermedio solo se puede crear cuando existen **los dos** reales. Así que la tarjeta termina un fotograma nuevo, pero no lo muestra enseguida: primero van los generados y solo después el nuevo. Mira las líneas inclinadas de la demo: con la generación activada son más largas.

| 30 FPS reales    | Mostrados | Retraso en la demo |
| ---------------- | --------- | ------------------ |
| Desactivado      | 30 FPS    | 33 ms              |
| 2x               | 60 FPS    | 50 ms              |
| 4x               | 120 FPS   | 58 ms              |
| 60 FPS de verdad | 60 FPS    | 17 ms              |

Además, los fotogramas generados no saben nada de tu última acción. Si pisas el freno, siguen mostrando el camino antiguo. Por eso 60 FPS generados se ven como 60, pero se sienten como 30 o algo peor.

Para compensar parte del retraso, los juegos activan **NVIDIA Reflex**, **AMD Anti-Lag 2** o **Intel XeLL** junto con la generación de fotogramas. Evitan que los fotogramas hagan cola y funcionan también sin ella.

### En el juego o en el controlador

También hay una versión que funciona en cualquier juego, desde el controlador o un programa aparte: **AFMF** (AMD), **Smooth Motion** (NVIDIA) y **Lossless Scaling**. No reciben del juego ni vectores de movimiento ni la interfaz por separado. Solo tienen la imagen terminada, así que cometen más errores. Si el juego tiene su propia opción, usa esa.

### Sobre esta demo

Los fotogramas de la demo se generan de verdad en tu tarjeta gráfica, a partir de dos fotogramas dibujados y sus vectores de movimiento. Es **nuestra versión simplificada**, sin flujo óptico y sin IA, así que la sombra y las ruedas se ven peor que en DLSS o FSR. La vista _Errores_ dibuja además el fotograma real de ese momento y los compara, algo que un juego no puede hacer.

El retraso está calculado, no medido. La demo tampoco tiene en cuenta el tiempo que tarda la propia generación.

## Coste de rendimiento

Un fotograma generado es mucho más barato que uno real, pero no es gratis. La tarjeta dedica a cada uno unos milisegundos o menos, y ese tiempo se le quita al juego. Así que 60 FPS a menudo se convierten en unos 100 a 110 y no en 120, porque el número de fotogramas **reales** baja un poco, a 50 o 55. Por eso también crece el retraso.

- **Si el que limita es el procesador**, la generación de fotogramas es cuando más ayuda: a la tarjeta le sobra tiempo y el procesador no participa en los fotogramas generados.
- **Si la tarjeta gráfica ya está al 100%**, se gana menos. Activa antes el escalado.
- Ocupa unos cientos de megabytes de **memoria de vídeo**. Si la memoria ya está llena, el juego puede empezar a dar tirones.

## Cuándo usarla

- **Consigue antes al menos 60 FPS reales**, con escalado o ajustes más bajos. Por debajo, los errores son mayores y el retraso es desagradable. La generación de fotogramas hace más fluido un juego que ya va bien, pero no rescata uno lento.
- **Necesitas una pantalla rápida.** En una de 60 Hz no hay dónde mostrar los fotogramas extra. 2x tiene sentido a partir de 120 Hz, y 4x a partir de 240 Hz.
- **En juegos tranquilos de un jugador** es una opción excelente, sobre todo con trazado de rayos.
- **En juegos competitivos** déjala desactivada. Ahí importa más la respuesta que la fluidez.
- **Con mando** el retraso se nota menos que con ratón.
- **Activa Reflex o Anti-Lag** si el juego no lo hace por sí solo.
- **Cuando compares cifras de FPS**, mira si cuentan los fotogramas generados. 120 FPS con generación no son lo mismo que 120 FPS reales.
