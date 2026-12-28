## Qué es

Sin aceleración, solo importa **cuánto** mueves el ratón. Con ella importa también lo **rápido** que lo mueves: un movimiento rápido gira la cámara más que uno lento, aunque tu mano haya recorrido la misma distancia.

La idea es tener lo mejor de los dos extremos. Un movimiento lento es preciso y uno rápido te da la vuelta sin levantar el ratón.

## Cómo funciona

### Una sensibilidad que no para de cambiar

El ratón informa continuamente de cuánto se ha movido. Con la distancia y el tiempo, el juego calcula la velocidad de tu mano y elige la sensibilidad según ella. El gráfico de la esquina de la demo muestra justo eso: una mano lenta está a la izquierda, una rápida a la derecha, y la altura de la línea dice cuánto gira la cámara por centímetro.

Sin aceleración la línea es plana. Con ella sube, normalmente hasta cierto límite.

### Por qué estorba a la memoria muscular

Cuando repites el mismo giro muchas veces, tu mano lo recuerda como un movimiento de una longitud determinada. Con aceleración la longitud ya no basta, también tienes que acertar con el ritmo.

En la demo, la mano ha aprendido un movimiento de 10 cm que a un ritmo medio gira exactamente 60 grados:

| Ritmo           | Sin aceleración | Con aceleración |
| --------------- | --------------- | --------------- |
| Lento (1 s)     | 60°             | 44°             |
| Medio (0,41 s)  | 60°             | 60°             |
| Rápido (0,15 s) | 60°             | 106°            |

En un momento de tensión tu mano se mueve más rápido que al practicar, así que la cámara se pasa del blanco.

Hay otra consecuencia. Si te mueves deprisa a la derecha y vuelves despacio al mismo punto de la alfombrilla, la cámara no regresa a donde empezó.

### Por qué la prueba apaga la luz

Mientras ves el blanco, tus ojos corrigen la mano y esconden el error. A oscuras solo queda lo que tu mano recuerda. Haz la prueba con aceleración y sin ella, y compara las columnas «Lento» y «Rápido». Algo de error queda incluso sin aceleración, porque las manos tampoco son perfectas.

## Windows tiene su propia aceleración

En los ajustes del ratón de Windows hay una opción llamada **Mejorar la precisión del puntero**. En realidad es aceleración del ratón, y suele venir activada. En el escritorio puede ser útil.

Muchos juegos la esquivan leyendo el ratón directamente, lo que se llama **Raw Input**. Si un juego no lo tiene, la aceleración de Windows también se aplica en él.

La demo también le pide al navegador el movimiento sin ese añadido. Si el navegador no lo admite, la aceleración de Windows puede influir en tus resultados.

## Cómo lo llaman los juegos

- **Aceleración del ratón** es el nombre más común.
- **Raw Input** o **Entrada directa** elimina la influencia de Windows. No tiene por qué quitar la aceleración que añade el propio juego.
- **Suavizado del ratón** es otra cosa: promedia tus movimientos, así que la cámara va un poco por detrás de tu mano. También es mejor desactivarlo.
- En los mandos hay una opción parecida llamada **Aceleración de la cámara** o **Aceleración de giro**, pero ahí la cámara se acelera mientras mantienes el stick inclinado.

## Coste de rendimiento

Ninguno. Es una multiplicación por cada movimiento del ratón.

## Cuándo usarla

- **Desactívala para shooters.** Es más fácil aprender cuando el mismo movimiento da siempre el mismo giro.
- **Activa Raw Input** si el juego lo tiene.
- **Si juegas en una alfombrilla pequeña,** la aceleración puede ayudarte a darte la vuelta. Prueba antes con una sensibilidad mayor.
- **Si llevas años usándola y aciertas,** no tienes que cambiar nada. Algunos jugadores excelentes usan aceleración, pero con una curva que han ajustado ellos mismos y que no tocan.
- **Después de desactivarla, date unos días.** Al principio todo te parecerá demasiado lento o demasiado rápido.
