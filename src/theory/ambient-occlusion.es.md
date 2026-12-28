## Qué es

Mira el rincón de una habitación o el hueco debajo de un armario. Está un poco más oscuro, aunque ninguna lámpara proyecte allí una sombra. La luz llega de todas partes, rebotando en las paredes, el suelo y el techo, pero en los sitios estrechos entra menos.

La **oclusión ambiental** (AO) añade ese oscurecimiento a los juegos: en los rincones, en los pliegues y donde un objeto toca a otro. Sin ella, los muebles parecen flotar un poco sobre el suelo.

No es lo mismo que las **sombras**. Una sombra tiene una causa clara, como el sol o una lámpara, y una forma. La oclusión ambiental es suave, no tiene dirección y está ahí incluso en un día nublado.

## Cómo funciona

Calcular cómo rebota de verdad la luz por una habitación es muy lento. Por eso los juegos suelen tomar un único número para toda esa luz y repartirlo por igual. Se llama **luz ambiental**, y es la razón de que los rincones se vean planos. La AO estima entonces lo encerrado que está cada punto y le quita parte de esa luz.

La mayoría de los juegos lo hace en **espacio de pantalla**: solo usa la imagen que ya está dibujada. La tarjeta gráfica conoce la **profundidad** de cada píxel, es decir, a qué distancia está de la cámara. A partir de la profundidad de los píxeles vecinos puede averiguar si algo sobresale alrededor de ese punto y tapa la luz.

### Los métodos

- **SSAO** (screen space ambient occlusion) se dio a conocer con _Crysis_ en 2007. Toma puntos al azar alrededor de cada píxel y cuenta cuántos quedan detrás de algo. Es sencillo, pero deja con facilidad halos oscuros alrededor de los objetos, incluso en una pared que está muy por detrás.
- **HBAO** (horizon-based) avanza desde cada píxel en varias direcciones y busca el **horizonte**: con cuánta pendiente se eleva el entorno. Cuanto más alto está el horizonte, menos luz entra. **HBAO+**, de NVIDIA, es una versión más rápida y mejorada.
- **GTAO** (ground truth) busca el horizonte a ambos lados y calcula exactamente cuánta luz cabe en medio. Su nombre viene de que intenta igualar el resultado correcto, el que se calcula despacio con rayos. Lo usan muchos juegos recientes.

También existe la AO por **trazado de rayos** (RTAO), que envía rayos de verdad por la escena. Ve incluso los objetos que no están en la imagen, pero cuesta mucho más.

### Ruido y desenfoque

Para un resultado perfecto, cada píxel necesitaría cientos de lecturas de profundidad. Los juegos usan entre 8 y 32, en una dirección un poco distinta para cada píxel. Por eso la imagen en bruto está llena de grano. Después se **desenfoca**, pero solo entre píxeles de la misma superficie, para que los bordes sigan nítidos. Desactiva el desenfoque en la demo con «Solo oclusión» y verás lo que hay debajo.

### Radio e intensidad

El **radio** decide hasta dónde cuentan los obstáculos. Uno pequeño solo oscurece los pliegues finos, y uno grande oscurece media habitación. Si además la **intensidad** es demasiado alta, todo parece sucio, como repasado con carboncillo. Los juegos antiguos se pasaban a menudo.

### Lo que no puede ver

Un método de espacio de pantalla solo conoce lo que hay en la imagen. Cuando un objeto sale por el borde de la pantalla, su oscurecimiento desaparece con él. Lo mismo ocurre con lo que está oculto detrás de otra cosa. Mueve la cámara hasta que una caja quede medio fuera de la imagen y mira el suelo a su lado.

En los mejores juegos, y en nuestra demo, la AO solo reduce la luz ambiental. Mira la mancha de sol en el suelo: sigue igual de clara. Algunos juegos simplemente oscurecen toda la imagen terminada, así que hasta los sitios soleados tienen bordes sucios.

## Coste de rendimiento

De bajo a medio. Depende del número de píxeles y de lecturas de profundidad, no de lo compleja que sea la escena, así que crece con la resolución. En 4K hay cuatro veces más píxeles que en 1080p.

Por eso muchos juegos la calculan a **media resolución**, es decir, con cuatro veces menos píxeles, y luego la estiran. La diferencia se nota sobre todo en los objetos finos. Usa poca memoria de vídeo, solo unas cuantas imágenes del tamaño de la pantalla. La AO por trazado de rayos es mucho más cara.

## Cuándo usarla

- **Déjala activada.** Para lo que cuesta, aporta mucho realismo a la escena.
- **Si puedes elegir el método**, GTAO o HBAO+ suelen ser mejores que SSAO a secas.
- **Si necesitas más fotogramas**, baja primero su calidad. Quítala solo al final, después de las sombras, los reflejos y la niebla volumétrica.
- **En juegos competitivos** mucha gente la quita, para ganar unos fotogramas y ver mejor en los rincones oscuros.
- **Si ves halos oscuros** alrededor de los personajes o de la hierba, prueba otro método. Si el juego no lo ofrece, a veces un nivel más bajo se ve más limpio.
- **Con iluminación global por trazado de rayos** a menudo no hace nada o no se puede elegir, porque esa ya calcula la oscuridad de los rincones.
