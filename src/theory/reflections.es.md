## Qué es

Las superficies brillantes muestran el mundo que las rodea: charcos, cristales, suelos pulidos, coches. En un juego eso no ocurre solo. La tarjeta gráfica dibuja cada objeto por separado, y mientras dibuja un charco no sabe qué hay encima. Cada reflejo que ves es un cálculo aparte, o un truco.

El ajuste de **reflejos** elige qué truco se usa y cuánto trabajo se le dedica.

## Cómo funciona

La luz rebota en un espejo con el mismo ángulo con el que llega. El juego sabe dónde están la cámara y el charco, así que calcula con facilidad de qué dirección viene el reflejo. Lo difícil es la pregunta siguiente: **¿qué hay en esa dirección?** Los métodos se diferencian en dónde buscan la respuesta.

### Cubemap

Un **cubemap** es una imagen del entorno en las seis direcciones, tomada normalmente mientras se hacía el juego. El charco solo lee el color de la dirección correcta. No cuesta casi nada.

Tiene dos defectos. Lo que se mueve no está en la imagen, así que en la demo falta el héroe. Y la imagen se tomó desde un único punto, de modo que desde cualquier otro el reflejo está un poco fuera de sitio. Mira el semáforo en el charco y luego cambia a trazado de rayos.

### SSR

**SSR** (screen space reflections) usa la imagen que se acaba de dibujar. Desde el charco avanza por el rayo reflejado en **pasos** pequeños y compara su posición con la profundidad de la imagen. Cuando el rayo queda detrás de algo, probablemente ha chocado con ello, y SSR copia de ahí el color.

Incluye todo lo que se mueve y encaja a la perfección. Pero SSR solo conoce lo que hay **en la pantalla**:

- **Fuera de la imagen.** Mira hacia abajo, al charco, y el héroe se sale por arriba de la pantalla. Sigue colgado allí, pero SSR no tiene de dónde copiarlo.
- **Oculto.** La cámara no ve la parte trasera del taxi ni lo que hay detrás, así que SSR tampoco.

Activa «Mostrar lo que SSR no ve» y las partes que faltan se colorean. Los juegos las rellenan con un cubemap y suavizan la transición. Por eso en muchos juegos los reflejos se desvanecen cerca del borde de la pantalla cuando mueves la cámara.

### Trazado de rayos

Aquí el rayo no viaja por la imagen, sino por **la propia escena**. El programa busca el primer triángulo con el que choca y calcula allí la luz, incluida la sombra. Da igual que ese punto esté o no en la pantalla.

Para no comprobar todos los triángulos, la escena se ordena en cajas dentro de cajas (un **BVH**). Si el rayo no toca una caja grande, se salta todo lo que contiene. Las tarjetas RTX, y las RX desde la serie 6000, tienen hardware especial para esto. La demo hace el mismo trabajo en un shader normal, así que funciona también en otras tarjetas.

### Reflejos planos

Los juegos antiguos solían dibujar toda la escena otra vez, volteada bajo el suelo. El resultado es perfecto, pero solo sirve para una superficie plana y casi duplica el trabajo. Todavía se usa en los espejos de los baños.

### Rugosidad

El agua quieta es lisa, así que todos los rayos rebotan igual y la imagen es nítida. En el asfalto rugoso los rayos se dispersan, y el reflejo es borroso. Cuanto más lejos está un objeto de la superficie, más borroso se vuelve. Sube la rugosidad y compara la cabeza del héroe con el hilo que tiene encima.

## Puddlegate

En 2018, justo antes de que saliera _Marvel's Spider-Man_, los jugadores notaron que una escena tenía charcos más pequeños que en el tráiler del año anterior. Acusaron al estudio de empeorar los gráficos, y la polémica se llamó «puddlegate» (de _puddle_, charco). Insomniac respondió que solo había cambiado el tamaño de los charcos, no la calidad. Un mes después del lanzamiento añadió **pegatinas** de charcos al modo foto, para que cada cual pusiera tantos como quisiera.

## Coste de rendimiento

- **Cubemap:** casi gratis.
- **SSR:** medio. Depende de la resolución, del número de pasos y de cuánta parte de la pantalla brilla. Muchos juegos lo calculan a media resolución.
- **Trazado de rayos:** alto. También gasta más memoria de vídeo, porque hay que guardar las cajas y actualizarlas para todo lo que se mueve.

Nuestra calle es pequeña, así que todos los métodos pueden ir rápido. En un juego real con millones de triángulos la distancia es mucho mayor.

## Cuándo usarlo

- **Para la mayoría,** SSR en medio o alto es el mejor equilibrio.
- **En ciudades mojadas e interiores con cristal** los reflejos se notan, así que ahí tiene sentido el trazado de rayos si te sobran fotogramas.
- **En bosques y desiertos** casi no hay nada que brille. Baja el ajuste y apenas verás la diferencia.
- **En juegos competitivos** ponlo en bajo. Un reflejo rara vez ayuda, y cuesta fotogramas.
- **Si los reflejos parpadean o desaparecen al girar la cámara,** es el defecto normal de SSR, no una avería de tu tarjeta.
