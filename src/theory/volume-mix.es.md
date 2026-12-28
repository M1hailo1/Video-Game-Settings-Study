## Qué es

Todo lo que oyes en un juego cae en unos pocos grupos: la **música**, los **efectos de sonido** (pasos, disparos, puertas, el tiempo, un martillo en un yunque) y los **diálogos** (las voces de los personajes). Muchos juegos añaden otros, como el **ambiente**, los **sonidos de la interfaz** o el **chat de voz**. Los ajustes de **mezcla de volumen** dan a cada grupo su propio control, más uno **general** que lo sube o lo baja todo a la vez.

Los diseñadores de sonido mezclan el juego para que todo encaje, pero no pueden saber dónde vas a jugar. En los altavoces de un televisor la música puede tapar las voces, en un shooter quizá quieras oír los pasos más que la banda sonora, y hay quien simplemente prefiere la música bajita. Los controles te dejan corregir el equilibrio para tu situación. Algunos juegos ofrecen también opciones predefinidas, como **Equilibrada**, **Música** o **Diálogos primero**.

## Cómo funciona

Dentro del juego, cada sonido se envía a un **bus**: un canal que reúne todos los sonidos de un tipo, como los faders de una mesa de mezclas. Cada control maneja el volumen de un bus, y los buses se juntan después en el bus general, cuyo control decide el resultado final.

1. **Cada sonido suena a su propio nivel.** Un susurro y una explosión ya están equilibrados entre sí dentro del bus de efectos.
2. **El control del bus escala todo el grupo.** Poner Música al 50% baja lo mismo todas las piezas, sin tocar los diálogos ni los efectos.
3. **El control general lo escala todo.** Va después de los demás, así que cambia el volumen total del juego sin cambiar el equilibrio.

**Los controles siguen el volumen que percibes, no la fuerza de la señal.** Nuestros oídos perciben el volumen en una escala logarítmica, que se mide en **decibelios** (dB). Si un control al 50% simplemente redujera la señal a la mitad, serían solo 6 dB menos, y la mayor parte de su recorrido apenas haría nada. Por eso los juegos lo ajustan con una curva. En la demo, 50% son unos 12 dB menos, que suena más o menos a la mitad, y 0% es silencio total (−∞ dB). El número junto a cada control muestra el valor en dB.

Muchos juegos además **atenúan** (ducking) la música y los efectos: los bajan un poco cada vez que habla un personaje y luego los devuelven. Así los diálogos se entienden sin que toques nada.

En la demo cada canal tiene un medidor, y el anillo sobre su fuente crece con su nivel. Prueba la mezcla Música: el laúd llena la plaza y cuesta entender al aldeano. Cambia a Diálogos y se vuelve a entender cada palabra.

## Coste de rendimiento

Ninguno. Cambiar el volumen de un bus es una multiplicación por muestra de sonido, lo más barato que un ordenador puede hacer con el audio. El juego mezcla todos sus buses de todos modos, digan lo que digan los controles. Ni siquiera apagar un canal del todo ahorra nada apreciable, porque la mayoría de los juegos sigue reproduciendo los sonidos en silencio, para que estén en el punto correcto si vuelves a subirlos.

## Cuándo usarla

- **Empieza con los diálogos al 100%**, los efectos entre el 70 y el 80% y la música entre el 50 y el 60%. Se parece a cómo se mezclan las películas: las voces arriba, el mundo justo por debajo y la música al fondo.
- **Baja la música en juegos competitivos**, o quítala. Los pasos y las recargas están en el bus de efectos y te dicen mucho más que la banda sonora.
- **Sube los diálogos o baja la música** si activas a menudo los subtítulos porque no entiendes a los personajes.
- **Usa el control general para equilibrar el juego con otras aplicaciones**, como el chat de voz o la música de fondo. Para el volumen total sirve igual de bien el del sistema o el de los auriculares.
- **No lo pongas todo al 100%** para que el juego suene más fuerte. Muchos están mezclados para sonar bien con algunos controles más bajos, y subirlo todo puede distorsionar los momentos fuertes.
