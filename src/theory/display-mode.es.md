## Qué es

Este ajuste decide cómo comparte el juego la pantalla con todo lo demás que hay en tu ordenador. Casi todos los juegos de PC ofrecen las mismas tres opciones:

- **Ventana.** El juego es una ventana normal con barra de título. Puedes moverla y a su alrededor se ve el escritorio.
- **Sin bordes** (también **Ventana sin bordes** o **Pantalla completa en ventana**). Sigue siendo una ventana, pero sin marco y exactamente tan grande como la pantalla. Parece pantalla completa.
- **Pantalla completa** (también **Pantalla completa exclusiva**). El juego se queda con todo el monitor y Windows se aparta.

En una captura, las dos últimas se ven iguales. La diferencia solo se nota cuando pulsas **Alt + Tab**, cuando llega un mensaje o cuando juegas a algo donde cuenta cada milisegundo. Las consolas no tienen este ajuste, porque ahí el juego siempre ocupa toda la pantalla.

## Cómo funciona

### Quién envía la imagen al monitor

Normalmente Windows no deja que los programas dibujen directamente en la pantalla. Cada ventana dibuja su propia imagen, y una parte de Windows llamada **compositor** (Desktop Window Manager, DWM) las junta todas en una, con la barra de tareas, las sombras y las notificaciones, y la envía al monitor.

- **Ventana:** el juego pasa por el compositor como cualquier otra ventana. El fotograma terminado espera a la próxima vez que Windows monte la imagen, y eso puede añadir hasta un refresco de retraso. En un monitor de 60 Hz son hasta 16,7 ms, y en uno de 144 Hz, hasta 7 ms.
- **Pantalla completa exclusiva:** el compositor queda fuera. El fotograma del juego va directo al monitor, así que es el camino más corto.
- **Sin bordes:** antes también pasaba por el compositor. Desde Windows 10, cuando no hay nada encima del juego, Windows puede dejar pasar sus fotogramas directamente (se llama **independent flip**). En cuanto algo tapa el juego, como un mensaje u otra ventana, vuelve al camino normal.

### Por qué Alt + Tab es lento en pantalla completa

En el modo exclusivo, el juego también puede cambiar la **resolución** y la frecuencia de refresco del monitor. Cuando sales del juego, todo eso tiene que volver a los valores del escritorio, y el monitor necesita un momento para adaptarse. Esa es la pantalla negra que ves en la demo. Además muchos juegos se ponen en pausa, y algunos antiguos hasta podían cerrarse en ese momento.

En los otros dos modos no hay ningún cambio de manos. Otra ventana pasa al frente y el juego sigue funcionando detrás.

### Qué pasa con la resolución

- **Ventana:** la resolución es el tamaño de la ventana. Una resolución más baja da una ventana más pequeña, no una imagen más borrosa.
- **Pantalla completa:** el monitor o la tarjeta gráfica estiran la resolución más baja por toda la pantalla.
- **Sin bordes:** la ventana es siempre tan grande como la pantalla. Algunos juegos dibujan a menos resolución y estiran ellos mismos la imagen, y otros fijan la resolución del escritorio y ofrecen en su lugar la escala de renderizado o el escalado.

### Hoy la frontera es difusa

Los juegos que usan **DirectX 12** ni siquiera tienen el antiguo modo exclusivo: su «Pantalla completa» es en realidad una ventana sin bordes con el camino directo. Windows hace algo parecido con muchos juegos anteriores gracias a las **optimizaciones de pantalla completa**. Por eso, en un juego nuevo, «Pantalla completa» a menudo cambia al instante con Alt + Tab, sin pantalla negra.

El botón al final del panel, que muestra esta demo en toda tu pantalla, funciona de la misma manera. Los navegadores no pueden quedarse con el monitor, así que abren una ventana sin bordes.

## Coste de rendimiento

Los FPS son casi los mismos en los tres modos. Sin bordes y ventana usan un poco más de memoria de vídeo y de energía porque el escritorio se sigue dibujando, pero en un ordenador normal la diferencia ronda el uno por ciento o menos.

La diferencia de verdad es el **retraso de entrada**, y es mayor en ventana: hasta un refresco más o menos. Windows 11 tiene una opción llamada **Optimizaciones para juegos en ventana** que también da el camino directo a esos juegos, y entonces la diferencia casi desaparece.

Hay otra cosa que vigilar: si tienes dos monitores con distinta frecuencia de refresco, un vídeo en el segundo puede hacer que el juego dé tirones cuando no está en pantalla completa. Era habitual en versiones antiguas de Windows y hoy es raro.

## Cuándo usarlo

- **Sin bordes** es la mejor opción para la mayoría: parece pantalla completa, Alt + Tab es instantáneo y en las versiones recientes de Windows es más o menos igual de rápido.
- **Pantalla completa** para juegos competitivos, para juegos antiguos (DirectX 9 y 11) y cuando quieres bajar la resolución y mantener la imagen en toda la pantalla.
- **Ventana** cuando quieres ver otra cosa a la vez, como una guía o un chat, o cuando un juego tiene problemas para arrancar en pantalla completa.
- **Si el juego da tirones o responde con lentitud** sin bordes, prueba primero la pantalla completa. No cuesta nada y puedes volver al momento.
- **Si G-Sync o FreeSync no funcionan**, comprueba si están activados también para juegos en ventana, o usa la pantalla completa.
- **Alt + Entrar** cambia entre ventana y pantalla completa en muchos juegos, incluso cuando no puedes llegar al menú.
