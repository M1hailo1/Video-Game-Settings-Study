## Qué es

Con los ojos cerrados sigues sabiendo de dónde viene un sonido: una puerta a tu izquierda, pasos detrás de ti, un pájaro encima. Solo tienes dos oídos, así que tu cerebro lo deduce de las pequeñas diferencias entre lo que oye cada uno y de cómo tu cabeza y tus orejas cambian el sonido por el camino.

El **estéreo** normal solo puede hacer que un sonido sea más fuerte en un oído que en el otro. Basta para izquierda y derecha, pero un sonido delante de ti y el mismo sonido detrás acaban siendo idénticos, y uno que está encima se queda en el centro. El **audio espacial** copia lo que tu cabeza y tus orejas le hacen al sonido, de modo que con unos auriculares normales parece venir de un sitio real a tu alrededor, también de detrás, de arriba y de abajo.

El ajuste tiene muchos nombres: **Audio espacial**, **Audio 3D**, **HRTF**, **Binaural** o **Modo auriculares**. Windows, las consolas y los auriculares tienen también sus propias versiones, como **Windows Sonic**, **Dolby Atmos for Headphones** y **DTS Headphone:X**.

## Cómo encuentran un sonido tus oídos

Tu cerebro usa tres pistas principales:

1. **Diferencia de tiempo.** Un sonido a tu izquierda llega al oído izquierdo un poco antes que al derecho, como mucho unos 0,7 milisegundos. El cerebro lo nota, sobre todo con los sonidos graves.
2. **Diferencia de nivel.** Tu cabeza tapa parte del sonido, así que el oído más alejado lo oye más flojo. Esta «sombra de la cabeza» funciona sobre todo con los agudos, porque los graves la rodean.
3. **La forma de la oreja.** Los pliegues de la oreja reflejan el sonido hacia el conducto auditivo de manera algo distinta para cada dirección, lo que debilita unas frecuencias agudas y refuerza otras. Las dos primeras pistas son iguales para todos los puntos de un cono alrededor de la línea que une tus oídos (el **cono de confusión**), y esta es la que distingue delante de detrás y arriba de abajo.

Por eso importa también el propio sonido: los pasos y los clics tienen muchas frecuencias y son fáciles de ubicar, mientras que un zumbido grave y liso es difícil. Prueba los distintos sonidos de la demo.

## Cómo funciona

Todas estas pistas juntas se llaman **función de transferencia relacionada con la cabeza** (**HRTF**): una descripción de cómo cambia un sonido de una dirección en su camino hacia cada oído. Se mide en una sala silenciosa con micrófonos diminutos en los oídos de una persona o de una **cabeza artificial**, como la de la demo, mientras un altavoz reproduce un sonido de prueba desde cientos de direcciones a su alrededor.

El juego sabe dónde está cada sonido respecto a tu cabeza. Para cada uno elige los filtros medidos para esa dirección (o mezcla los más cercanos) y pasa el sonido por ellos, un filtro por oído. Eso se llama **convolución**. El resultado es una señal estéreo que lleva las tres pistas, así que tu cerebro oye el sonido «ahí fuera» y no dentro de la cabeza. Encima se añade la distancia: cuanto más lejos está el sonido, más flojo se oye, y muchos juegos suman también el eco de la sala.

La demo usa el HRTF que trae tu navegador. **Mono** envía el mismo sonido a los dos oídos, **Panorámica estéreo** solo cambia el nivel en cada uno (lo que hacen los juegos sin audio espacial) y **Espacial (HRTF)** lo filtra como se ha descrito. Mira los medidores de los oídos: en el trayecto «Por encima de la cabeza», la panorámica estéreo apenas se mueve mientras el dron pasa sobre ti.

El audio espacial tiene dos límites que conviene conocer:

- **Cada persona tiene unas orejas distintas.** Un HRTF medido en las de otra persona funciona bien para la mayoría, pero no para todo el mundo. Algunas personas oyen detrás lo que está delante, o todo un poco demasiado alto. Algunos juegos te dejan elegir entre varios perfiles de HRTF: pruébalos y quédate con el que suene más natural.
- **Necesita auriculares.** Con altavoces, cada oído oye los dos, y eso mezcla las señales izquierda y derecha, filtradas con tanto cuidado. Para altavoces, usa la opción de altavoces o envolvente del juego.

## Coste de rendimiento

Filtrar un sonido para una dirección es barato para un procesador moderno, pero en un juego pueden sonar decenas o cientos a la vez, y cada uno necesita sus propios filtros, que se actualizan cada vez que se mueven el sonido o tu cabeza. Por eso los juegos suelen dar audio espacial solo a los sonidos más importantes, como pasos, disparos y voces, y mezclan de la forma normal los sonidos de fondo.

En la práctica cuesta un pequeño porcentaje de un núcleo del procesador y no tiene efecto visible en los FPS. El audio espacial nunca es un ajuste que haya que quitar para ganar rendimiento.

## Cuándo usarlo

- **Actívalo cuando uses auriculares**, sobre todo en shooters competitivos, donde oír si unos pasos están arriba, abajo o detrás puede decidir un combate.
- **Usa solo un tipo a la vez.** Si el juego tiene su propia opción HRTF, desactiva Windows Sonic o Dolby Atmos for Headphones, y al revés. Filtrar el sonido dos veces lo hace raro y más difícil de ubicar.
- **Desactívalo con altavoces** y elige la configuración de altavoces del juego.
- **Si los sonidos parecen venir del sitio equivocado**, prueba los otros perfiles HRTF si el juego los tiene. Si nada te convence, el estéreo normal es mejor que una mezcla espacial que te confunda.
