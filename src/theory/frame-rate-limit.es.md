## Qué es

Sin límite, la tarjeta gráfica hace tantos fotogramas como puede. En cuanto termina uno empieza el siguiente, aunque tu monitor no vaya a mostrar nunca la mayoría. Entonces trabaja siempre a plena potencia, se calienta y sus ventiladores hacen ruido.

Un **límite de FPS** fija el máximo de fotogramas por segundo que puede hacer el juego. Si un fotograma está listo antes de tiempo, la tarjeta descansa hasta que toca el siguiente.

Parece raro pedir menos fotogramas, pero con un límite el juego a menudo se siente **mejor**. Unos 60 FPS estables pueden parecer más fluidos que una cifra que no para de saltar entre 60 y 110.

## Cómo funciona

El juego divide un segundo entre el límite para saber cuánto debe durar un fotograma:

| Límite  | Tiempo por fotograma |
| ------- | -------------------- |
| 30 FPS  | 33,3 ms              |
| 60 FPS  | 16,7 ms              |
| 120 FPS | 8,3 ms               |
| 144 FPS | 6,9 ms               |
| 240 FPS | 4,2 ms               |

Si el límite es 60 y un fotograma está listo a los 10 ms, el juego espera los 6,7 ms que quedan. Si el fotograma necesita 20 ms, no hay nada que esperar. Un límite solo puede frenar el juego, nunca acelerarlo, así que uno por encima de lo que alcanza tu tarjeta no hace nada.

**El ritmo de los fotogramas.** La fluidez no es solo cuántos hay, sino lo regularmente que llegan. El gráfico de la demo muestra lo que tardó cada uno. Sin límite la línea da saltos, porque cada vista es algo más fácil o más difícil de dibujar. Con un límite que la tarjeta siempre puede mantener, la línea es plana.

**El 1% más bajo.** La media esconde las ralentizaciones breves. Por eso las pruebas muestran también los FPS durante el 1% de fotogramas más lentos. Cuanto más cerca estén de los FPS medios, más estable es el juego. Un buen límite acerca las dos cifras.

**Dónde se puede poner el límite:**

- **En el juego.** Suele ser lo mejor, porque el juego puede esperar antes de leer el ratón y el teclado, y así el retraso sigue siendo bajo.
- **En el controlador de la tarjeta** o en un programa aparte. Funciona con casi todos los juegos, pero a menudo añade algo más de retraso.

**Un límite no es V-Sync.** V-Sync alinea los fotogramas con los refrescos del monitor. Un límite solo cuenta el tiempo, así que por sí solo no elimina el tearing.

**La demo** simula la tarjeta gráfica. Su consumo y su temperatura son cifras inventadas pero realistas, no lecturas de tu ordenador, y el contador de FPS de la esquina es el de la página web, no el del juego del monitor. El recorrido dura 8 segundos: campo abierto y luego un bosque que da casi el doble de trabajo. Tu monitor real no puede mostrar más que su propia frecuencia de refresco, así que en uno de 60 Hz no verás diferencia entre 60 y 144.

## Coste de rendimiento

El límite en sí no cuesta nada y libera a la tarjeta de un trabajo que no verías. Menos trabajo significa menos consumo, menos calor y ventiladores más silenciosos. En un portátil, además, la batería dura más.

Pero un límite más bajo tiene su precio. A 30 FPS cada imagen permanece 33 ms en la pantalla, así que el movimiento rápido va a trompicones y el juego reacciona más tarde a lo que haces.

Cuando la tarjeta está **ocupada al 100%**, el trabajo ya preparado puede acumularse delante de ella y el retraso crece. Un límite un poco por debajo de lo que alcanza le deja margen, así que el juego puede responder antes aunque los FPS sean menores.

## Cuándo usarlo

- **Parte de tu monitor.** Tiene poco sentido pasar mucho de su frecuencia de refresco, salvo en juegos competitivos.
- **Monitor con G-Sync, FreeSync o VRR:** pon el límite entre 3 y 5 FPS por debajo de la frecuencia de refresco, por ejemplo 140 en uno de 144 Hz. Así el juego no supera la frecuencia máxima que el monitor puede seguir.
- **FPS que saltan mucho:** mira los FPS más bajos en las partes exigentes y pon el límite cerca.
- **Sin VRR, elige un número que divida exactamente la frecuencia de refresco:** 30 o 60 a 60 Hz, 48 o 72 a 144 Hz. Si no, algunos fotogramas permanecen en pantalla más tiempo que otros.
- **Portátil con batería:** un límite de 30 a 60 FPS cambia mucho el calor y la autonomía.
- **Shooters competitivos:** un límite alto o ninguno. Más fotogramas significan menos retraso, incluso por encima de la frecuencia de refresco del monitor.
- **Menús:** si los ventiladores se oyen en el menú principal, quizá el juego esté dibujando una imagen sencilla cientos de veces por segundo. Un límite lo arregla.
