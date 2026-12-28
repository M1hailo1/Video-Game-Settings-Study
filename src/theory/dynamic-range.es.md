## Qué es

El **rango dinámico** es la diferencia entre los sonidos más flojos y los más fuertes de una mezcla. El volumen se mide en **decibelios** (dB), una escala en la que cada 10 dB más suenan más o menos el doble de fuerte. En una película o un juego mezclados para el cine, una explosión puede estar 30 dB o más por encima de un susurro, así que suena unas ocho veces más fuerte. Ese contraste es lo que hace que las explosiones parezcan enormes.

Solo funciona en la habitación adecuada. Con buenos altavoces y en silencio se oyen bien los dos extremos. Con los altavoces del televisor, en un portátil o de noche, cuando hay que tener el volumen bajo, provoca el problema clásico: subes el volumen para entender el diálogo y la siguiente explosión es demasiado fuerte. Entonces lo bajas y te pierdes la frase siguiente.

El ajuste de **Rango dinámico** elige cuánto de ese contraste conserva el juego. A menudo es una lista de opciones, como **Amplio / Medio / Estrecho**, **Cine en casa / TV / Auriculares**, o un interruptor de **Modo noche**. Los televisores, los receptores AV y Windows (**Ecualización de volumen**) tienen ajustes parecidos.

## Cómo funciona

Un juego no guarda varias mezclas. Reproduce todos los sonidos en una sola y al final la pasa por un **compresor**, que baja el volumen automáticamente cuando el sonido se hace fuerte.

1. **Umbral.** Por debajo de este nivel el compresor no hace nada. Los sonidos flojos pasan sin cambios.
2. **Proporción.** Por encima del umbral, el sonido solo sube una parte. Con 4:1, un sonido que supera el umbral en 8 dB sale solo 2 dB por encima. Un compresor con una proporción muy alta, como 20:1, se llama **limitador**: casi nada pasa del umbral.
3. **Ataque y liberación.** Lo rápido que reacciona el compresor cuando empieza un sonido fuerte (unos milisegundos) y lo rápido que suelta cuando termina (unos cientos de milisegundos). Si suelta demasiado despacio, todo lo que sigue a una explosión queda demasiado flojo. Si suelta demasiado rápido, se oye cómo el volumen «bombea».
4. **Ganancia de compensación.** Ahora que las partes más fuertes son más bajas, se vuelve a subir toda la mezcla. Esto es lo que hace que los susurros suenen más. Las partes fuertes se quedan más o menos donde estaban y las flojas se les acercan.

En la demo, el gráfico muestra en gris el nivel antes del compresor y en color lo que oyes. En **Amplio** las dos líneas son iguales y la diferencia entre las explosiones y los susurros es de unos 30 dB. **Medio** levanta los susurros y reduce la diferencia a unos 15 dB, y **Noche** comprime tanto que solo quedan unos 8 dB. Mira cómo salta «El compresor baja» en cada explosión.

La compresión tiene un precio. El sonido se aplana: las explosiones pierden pegada, y en un juego cuesta más calcular a qué distancia está algo, porque un sonido lejano y uno cercano acaban casi con el mismo volumen. También sube el ruido flojo, como el viento o el zumbido de fondo.

## Coste de rendimiento

Ninguno digno de mención. Un compresor hace unos pocos cálculos por cada muestra de sonido, y el juego solo usa uno para toda la mezcla. Hasta un procesador modesto lo lleva sin ningún efecto medible en los FPS. El ajuste solo trata de cómo quieres que suene el juego.

## Cuándo usarlo

- **Amplio** con buenos altavoces o auriculares, en una habitación silenciosa y a un volumen normal. Es la mezcla que pensaron los diseñadores de sonido.
- **Medio** (a menudo «TV») con los altavoces de un televisor o un portátil, o en una habitación con algo de ruido de fondo.
- **Noche** cuando juegas tarde, tienes que mantener el volumen bajo o estás en un sitio ruidoso, como un tren. También es buena opción si te cuesta entender los diálogos.
- **Cuida tus oídos.** Si en Amplio subes el volumen solo para oír los diálogos, las partes fuertes pueden alcanzar niveles que con el tiempo dañan el oído, sobre todo con auriculares. Mejor usa un rango más estrecho.
- **En juegos competitivos** algunos usan un rango más estrecho para que los pasos flojos suenen más, y otros prefieren Amplio porque es más fácil calcular a qué distancia está un sonido. Prueba los dos.
