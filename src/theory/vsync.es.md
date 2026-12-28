## Qué es

Un monitor no cambia su imagen de golpe. La dibuja línea a línea, de arriba abajo, un número fijo de veces por segundo: 60 en un monitor de 60 Hz, 144 en uno de 144 Hz. La tarjeta gráfica trabaja a su propio ritmo y termina los fotogramas cuando puede.

Si llega un fotograma nuevo cuando el monitor va por la mitad, la parte de arriba de la pantalla muestra el antiguo y la de abajo el nuevo. Cuando la cámara se mueve deprisa, las dos mitades no encajan y la imagen parece cortada. Eso se llama **tearing**, o desgarro de la imagen.

**V-Sync** (sincronización vertical) hace esperar a la tarjeta gráfica: un fotograma nuevo solo puede mostrarse cuando el monitor empieza una imagen nueva desde arriba. Los cortes desaparecen, pero la espera cuesta algo de respuesta y, a veces, muchos FPS.

## Cómo funciona

La tarjeta gráfica guarda en memoria al menos dos imágenes. El monitor lee el **búfer frontal**, mientras el fotograma siguiente se dibuja en el **búfer trasero**. Cuando está listo, los dos se intercambian. V-Sync decide cuándo puede ocurrir ese intercambio.

- **Desactivado.** Los búferes se intercambian en cuanto el fotograma está listo, vaya por donde vaya el monitor. Cada fotograma se muestra lo antes posible, pero casi cada intercambio deja un corte.
- **Activado.** El intercambio espera a la breve pausa entre dos refrescos (el **intervalo vertical**). Cada refresco muestra un fotograma entero.
- **Adaptativo.** Se comporta como Activado mientras el juego sigue el ritmo del monitor. Cuando un fotograma llega tarde, se muestra de inmediato, con un corte, en vez de esperar al siguiente refresco.

**Por qué los FPS pueden caer a la mitad.** Con dos búferes, la tarjeta no tiene dónde dibujar mientras espera un fotograma terminado. Supón que el monitor se refresca cada 16,7 ms y un fotograma tarda 18 ms. Pierde su refresco por un pelo, espera al siguiente y se muestra a los 33,3 ms. Un juego que podría ir a 55 FPS va ahora a 30. Pon la demo a 60 Hz y 55 FPS y cambia entre Activado y Adaptativo para verlo.

El **triple búfer** añade una tercera imagen, así que la tarjeta puede empezar el fotograma siguiente mientras el terminado espera. Los FPS ya no caen directamente a la mitad, pero algunos fotogramas permanecen en pantalla más que otros, así que el movimiento puede parecer irregular. También usa algo más de memoria. La demo usa dos búferes.

La **frecuencia de refresco variable** (G-Sync, FreeSync, VRR) le da la vuelta a la idea: es el monitor el que espera a la tarjeta gráfica. Empieza un refresco nuevo cuando hay un fotograma listo, así que no hay cortes ni apenas espera. Solo funciona dentro del rango del monitor, por ejemplo de 48 a 144 Hz.

**La demo** dibuja ella misma los cortes, en un monitor simulado. Tu navegador siempre está sincronizado con tu monitor real, así que en una página web no se puede mostrar tearing de verdad. A cámara lenta, la línea blanca es el sitio por donde va dibujando el monitor, la franja de la izquierda muestra de qué fotograma viene cada parte de la imagen y las flechas rojas de la derecha marcan los cortes.

## Coste de rendimiento

V-Sync casi no da trabajo adicional, pero cambia cuántos fotogramas ves:

| El juego podría ir a | V-Sync desactivado | V-Sync activado, 60 Hz | Adaptativo, 60 Hz |
| -------------------- | ------------------ | ---------------------- | ----------------- |
| 120 FPS              | 120                | 60                     | 60                |
| 60 FPS               | 60                 | 60                     | 60                |
| 55 FPS               | 55                 | 30                     | 55                |
| 35 FPS               | 35                 | 30                     | 35                |

También añade **retraso de entrada**: el juego lee tu ratón al principio de un fotograma, y el fotograma terminado espera luego a mostrarse. A 60 Hz suele ser hasta un refresco (16,7 ms), y más en juegos que preparan varios fotogramas por adelantado. Cuanto más rápido es el monitor, más corta es la espera. Por otro lado, la tarjeta descansa mientras espera, así que consume menos y va más fresca y silenciosa.

## Cuándo usarlo

- **Monitor con G-Sync, FreeSync o VRR:** activa eso primero. Muchos dejan además V-Sync activado en el controlador y limitan los FPS un poco por debajo de la frecuencia de refresco, para que el juego nunca salga del rango del monitor.
- **Juegos tranquilos y con historia:** actívalo si tus FPS se mantienen por encima de la frecuencia de refresco. La imagen es estable y el retraso cuesta notarlo.
- **Shooters competitivos:** desactívalo. Un pequeño corte es menos problema que una reacción tardía.
- **FPS que rondan la frecuencia de refresco:** usa Adaptativo, o baja los ajustes gráficos hasta que los FPS se queden por encima.
- **FPS muy por debajo de la frecuencia de refresco:** desactívalo, o limita el juego a un número que la divida exactamente, como 30 FPS a 60 Hz.
- **144 Hz y más:** los cortes siguen ahí, pero cada uno dura menos, así que muchos jugadores ya no los notan.
