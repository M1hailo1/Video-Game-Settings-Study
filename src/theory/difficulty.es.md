## Qué es

La dificultad decide cuánto te perdona el juego los errores. Detrás de una sola palabra como _Normal_ o _Difícil_ suele haber decenas de números y reglas que cambian a la vez, y los juegos rara vez te dicen cuáles.

La demo es una pelea a cuchillo en el desierto, uno contra cuatro, con cinco de esas reglas a la vista.

## Cómo funciona

### Los números

La forma más sencilla de hacer un juego más difícil es dar más **vida** a los enemigos y que sus golpes hagan más **daño**. Es barato de hacer: los mismos enemigos, solo que con otros números.

También es la forma de la que más se quejan los jugadores. Cuando un enemigo solo tiene más vida, haces lo mismo durante más tiempo. A esos enemigos se los llama **esponjas de balas**.

### El comportamiento

La otra forma es cambiar lo que hacen los enemigos:

- **Cuántos atacan a la vez.** En muchos juegos de acción los enemigos no se lanzan todos sobre ti, esperan su turno. El juego reparte un número limitado de permisos para atacar, a menudo llamados **fichas**. En la demo, un enemigo con un círculo rojo tiene una, y uno con un círculo amarillo la está esperando.
- **Cuánto dura el aviso.** Antes de golpear, el enemigo levanta el cuchillo. Se llama **telegrafiar** el ataque, y te da tiempo a reaccionar. Una persona necesita alrededor de un cuarto de segundo solo para reaccionar a algo que ve, y después aún tiene que decidir qué hacer.
- **Cuánto descansan.** La pausa entre ataques es tu ocasión de golpear.

Oculta las reglas en la demo y verás la pelea tal como la muestra normalmente un juego.

### Qué importa más

Depende de quién juegue. Estos son los porcentajes de peleas ganadas en nuestra simulación, con 1000 peleas por número (la demo juega 200, así que sus cifras varían un poco):

| Jugador | Fácil | Normal | Difícil |
| ------- | ----- | ------ | ------- |
| Novato  | 100%  | 26%    | 0%      |
| Medio   | 100%  | 92%    | 7%      |
| Experto | 100%  | 100%   | 54%     |

El mismo _Normal_ es una victoria casi segura para uno y una derrota casi siempre para otro. Por eso ningún nivel puede servir a todo el mundo.

También cambiamos una regla cada vez, de su valor de Normal al de Difícil. Para el jugador medio, las mayores diferencias vinieron del **aviso más corto** y de la **vida extra**: pasó de ganar alrededor del 95% de las peleas a cerca del 70%. Dejar que ataque un tercer enemigo no cambió casi nada por sí solo, porque cada cuchillo que paras también deja a un enemigo vulnerable.

Estos jugadores son simulados y simplificados, así que los números solo valen para esta demo. Los estudios de verdad hacen algo parecido, pero además prueban con personas reales.

### Dificultad adaptativa

Algunos juegos cambian la dificultad mientras juegas. _Resident Evil 4_ debilita a los enemigos sin decirlo cuando lo pasas mal y los endurece cuando te va bien. _Left 4 Dead_ tiene un «Director» que decide cuándo enviar más zombis y cuándo dejarte descansar.

En la demo, cada golpe que recibes baja el nivel y cada enemigo que vences lo sube. Así el novato gana alrededor del 90% de las peleas, y el experto, que en Normal nunca pierde, a veces lo hace.

También tiene un inconveniente. Cuando los jugadores se dan cuenta, pueden jugar mal a propósito para que el juego se ablande, o sentir que una victoria no era del todo suya. Por eso algunos juegos te dejan quitarla y otros nunca la mencionan.

## Coste de rendimiento

Prácticamente ninguno. Las reglas son solo unos números. En algunos juegos un nivel más alto también trae más enemigos, y entonces el procesador y la tarjeta gráfica tienen algo más de trabajo.

## Cuándo usarla

- **Empieza en Normal** si no lo tienes claro. Suele ser el nivel en torno al que se diseñó el juego.
- **Elige Fácil o Historia** si te interesa sobre todo la historia, si este tipo de juego es nuevo para ti o si no tienes mucho tiempo.
- **Elige Difícil** si ya conoces el género y quieres verte obligado a usar todo lo que ofrece el juego.
- **Cámbiala durante la partida** si te deja. Si pierdes diez veces la misma pelea y ya no te diviertes, bájala.
- **Comprueba a qué afecta.** Algunos juegos reservan logros o finales para un nivel, o no te dejan volver a subirlo.
- **Busca opciones separadas.** Cada vez más juegos te dejan cambiar por separado el daño, el margen para parar golpes o la vida de los enemigos. Es lo que más ayuda a los jugadores con discapacidad, porque pueden facilitar solo la parte que los frena.
