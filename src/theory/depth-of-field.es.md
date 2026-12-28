## Qué es

El objetivo de una cámara, igual que tu ojo, solo puede enfocar a una distancia cada vez. Lo que está a esa distancia se ve nítido, y cuanto más delante o detrás está algo, más borroso queda. El margen que aún parece nítido se llama **profundidad de campo**. Un retrato con el fondo cremoso y difuminado tiene poca profundidad de campo; un paisaje nítido desde las flores a tus pies hasta las montañas tiene mucha.

La cámara de un juego no tiene objetivo, así que por defecto todo es perfectamente nítido. El ajuste de **Profundidad de campo** le devuelve ese desenfoque. Los juegos lo usan para guiar tu mirada en las cinemáticas, para difuminar el mundo cuando apuntas o lees un mapa y para que una escena pequeña parezca una foto. También es lo que convierte las luces del fondo en esas formas redondas y suaves llamadas **bokeh** (de la palabra japonesa para «desenfoque»).

El ajuste suele llamarse **Profundidad de campo** o **DOF**, con Activado/Desactivado o Bajo/Alto. Algunos juegos solo lo usan en las cinemáticas y tienen otra opción para la partida.

## Cómo funciona

La profundidad de campo es un efecto de **posprocesado**. Se aplica a la imagen terminada y usa el **búfer de profundidad**, que el juego ya tiene, para saber a qué distancia está cada píxel.

1. **Círculo de confusión.** Para cada píxel, el juego calcula lo borroso que debe estar. En el sensor de una cámara real, un punto desenfocado no aparece como un punto, sino como un disco pequeño llamado **círculo de confusión**. Su tamaño depende del objetivo: crece con la diferencia entre 1/distancia y 1/distancia de enfoque, y con el tamaño de la abertura, la **apertura**. Esta se indica con un **número f**: f/1.4 es una abertura grande, con un desenfoque fuerte y una zona nítida estrecha, y f/16 una diminuta que lo mantiene casi todo nítido. La vista «Mapa de enfoque» de la demo muestra ese tamaño: naranja delante del foco, azul detrás.
2. **Desenfoque.** Después se desenfoca cada píxel en su propia medida. Hay dos maneras habituales:
   - **Gaussiano** (barato, a menudo «Bajo»): toda la imagen se desenfoca una vez, normalmente a media resolución, y se mezcla en cada píxel según su círculo de confusión. Las luces brillantes se vuelven manchas suaves, y un objeto borroso delante de uno nítido conserva un borde duro, porque el desenfoque solo se mezcla donde está el propio objeto.
   - **Bokeh** (caro, a menudo «Alto»): cada píxel reúne muchas muestras en un disco a su alrededor y se queda con aquellas cuyo desenfoque es lo bastante grande para alcanzarlo. Una luz diminuta se extiende así en un disco completo del tamaño de su desenfoque, como en una foto, y los objetos borrosos de delante pueden derramarse sobre los nítidos de detrás. Repartir las muestras en un hexágono o un octágono en lugar de un disco copia la forma de las láminas de un diafragma real.
3. **Enfoque.** Los juegos eligen la distancia de enfoque de varias maneras: fija en las cinemáticas, sobre lo que haya en el centro de la pantalla o sobre el blanco al que apuntas, normalmente con una transición corta como la del autofoco de una cámara. En la demo puedes hacer clic en cualquier cosa para enfocarla.

## Coste de rendimiento

La versión gaussiana es barata: unas pocas pasadas pequeñas a media resolución, unas 13 lecturas de textura por píxel en la demo. El bokeh es mucho más caro, porque cada píxel lee decenas o cientos de muestras. Por eso los juegos (y la demo) suelen calcularlo a media resolución, lo que reduce el coste a la cuarta parte, y muchos se saltan los píxeles que ya son nítidos. En la demo, el bokeh cuesta aun así unas cuatro veces más que el desenfoque gaussiano.

El coste crece también con el tamaño del desenfoque: una apertura grande significa discos mayores, que necesitan más muestras para verse suaves. En un juego típico, la profundidad de campo cuesta un pequeño porcentaje de los FPS, y más en cinemáticas con mucho bokeh.

## Cuándo usarla

- **Déjala activada en las cinemáticas y el modo foto.** Es donde más aporta y no te cuesta nada importante.
- **Quítala en juegos competitivos** si difumina el fondo durante la partida: un enemigo borroso a lo lejos es más difícil de ver.
- **Quítala si la imagen te parece demasiado blanda** o si el juego difumina cosas que quieres ver. Muchos jugadores lo hacen.
- **Para ganar unos fotogramas**, Bajo es un buen término medio: el desenfoque es más sencillo, pero mucho más barato que en Alto.
