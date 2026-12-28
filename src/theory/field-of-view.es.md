## Qué es

El **campo de visión** (FOV) es el ángulo del mundo del juego que cabe en tu pantalla. A 60° ves una franja estrecha justo delante, como si miraras por una ventana. A 110° ves también mucho de lo que tienes a los lados.

La pantalla no crece, así que una vista más amplia tiene un precio: todo tiene que encoger para hacer sitio. Una vista amplia muestra más mundo, pero cada cosa que hay en él es más pequeña.

Es sobre todo un ajuste de los juegos en primera persona, normalmente un control entre unos 60 y 120 grados. Muchos juegos tienen otro para el **campo de visión del arma** (viewmodel FOV). Los juegos en tercera persona suelen ofrecer en su lugar la **distancia de la cámara**, que también muestra más entorno, pero alejando la cámara.

## Cómo funciona

En cada fotograma, el juego proyecta el mundo 3D sobre una pantalla plana. El campo de visión decide lo ancha que es la pirámide de espacio que se comprime en ella. Todo lo de dentro se dibuja y todo lo de fuera se omite. El mapa pequeño de la demo muestra esa pirámide desde arriba: los puntos llenos son blancos que ves, y los vacíos están cerca pero fuera de la imagen.

Cambiar el ángulo hace cuatro cosas a la vez:

- **Ves más hacia los lados.** En un pasillo, un blanco que a 60° ya ha salido de la pantalla sigue viéndose a 110°.
- **Lo que hay delante se hace más pequeño.** Comparado con 90°, un blanco lejano se ve unas 1,7 veces más grande a 60° y algo más de la mitad a 120°. Es justo como funciona el zoom: la mira de un rifle de precisión es simplemente un campo de visión muy estrecho.
- **La velocidad se siente distinta.** En la demo la velocidad al correr nunca cambia, pero con un ángulo amplio las paredes pasan volando por los bordes de la pantalla y parece mucho mayor. Los juegos de carreras lo aprovechan y abren un poco la vista cuando aceleras. Muchos shooters hacen lo mismo cuando corres.
- **Los bordes se estiran.** Una pantalla plana no puede mostrar un ángulo amplio sin deformarlo. Una bola en el centro parece redonda, pero en el borde se convierte en un huevo: unas 1,15 veces más ancha que alta a 60°, 1,4 veces a 90° y 2 veces a 120°. Quédate quieto en la demo y gira hasta que una lámpara redonda quede en el borde.

El estiramiento no es un fallo. La imagen se vería bien si tu ojo estuviera tan cerca del monitor que la pantalla ocupara el mismo ángulo que el campo de visión del juego. Nadie se sienta tan cerca, así que los bordes parecen estirados.

**¿Horizontal o vertical?** El mismo número puede significar cosas distintas. Algunos juegos miden el ángulo a lo ancho de la pantalla, otros de arriba abajo, y algunos antiguos usan el ancho de una vieja pantalla 4:3. En una pantalla 16:9 normal:

| Horizontal (16:9) | Vertical | Horizontal (4:3) |
| ----------------- | -------- | ---------------- |
| 60°               | 36°      | 47°              |
| 70°               | 43°      | 55°              |
| 90°               | 59°      | 74°              |
| 106°              | 74°      | 90°              |
| 120°              | 89°      | 105°             |

Así que «90» en un juego puede verse como «106» en otro. Si quieres la misma vista en todas partes, averigua primero qué ángulo mide cada juego. En un monitor **ultrapanorámico**, la mayoría conserva el ángulo vertical y añade más imagen a los lados.

**El campo de visión del arma.** Si el arma se dibuja con el mismo ángulo amplio que el mundo, se ve pequeña y extrañamente estirada. Por eso muchos shooters la dibujan con un campo de visión propio, más estrecho. Solo cambia el aspecto del arma, no adónde van los disparos.

**El mareo.** Una vista estrecha en una pantalla cercana a la cara es una causa habitual de náuseas en los juegos en primera persona. El juego muestra una porción pequeña del mundo, pero la extiende por gran parte de tu visión, así que cada giro parece exagerado. Ampliar la vista suele ayudar. Pero no a todo el mundo le pasa igual: a algunas personas lo que las marea es el movimiento rápido en los bordes de una vista muy amplia.

## Coste de rendimiento

De pequeño a medio, y depende del juego. El número de píxeles es el mismo, pero una vista más amplia contiene más objetos, así que el procesador y la tarjeta gráfica tienen más que preparar y dibujar. En un pasillo cerrado apenas lo notarás. En un mundo abierto o en una gran partida multijugador, pasar de 70° a 110° puede costar una parte apreciable de los FPS.

Es también una de las razones por las que los juegos de consola usaron durante años una vista estrecha: con menos objetos en pantalla es más fácil mantener unos FPS estables. La otra razón es la distancia al televisor.

## Cuándo usarlo

- **En un monitor de escritorio:** empieza entre 90 y 100° en horizontal. Estás cerca y la pantalla llena gran parte de tu visión, así que un ángulo más amplio resulta natural.
- **En un televisor al otro lado del salón:** suele bastar con 70 a 80°. Desde el sofá la pantalla parece pequeña, y con un ángulo amplio los enemigos serían diminutos.
- **En shooters multijugador rápidos:** de 100 a 110° te ayudan a ver a los enemigos de los lados. Por encima, los lejanos cuestan de ver y de acertar.
- **Si te mareas,** amplía primero la vista, de 5 en 5 o de 10 en 10 grados. También ayuda quitar el desenfoque de movimiento y el temblor de cámara.
- **Si quieres un aire de cine** en un juego lento con historia, una vista más estrecha mantiene a los personajes y las caras grandes y sin deformar.
- **Date tiempo.** Cualquier cambio resulta raro la primera media hora. Elige un valor y mantenlo una temporada, porque tu puntería también se acostumbra a él.
