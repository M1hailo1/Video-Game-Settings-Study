## Qué es

Un juego no envía «el sonido» como una única señal. Envía un conjunto de **canales**, uno por cada altavoz que espera que tengas. El ajuste **Configuración de altavoces** le dice cuál debe ser ese conjunto:

- **Auriculares**: dos canales, uno por oído, filtrados para que los sonidos parezcan venir de todas partes (mira Audio espacial).
- **Estéreo**: dos canales, **izquierdo** y **derecho**, para dos altavoces o un televisor.
- **5.1**: cinco altavoces completos a tu alrededor (frontal izquierdo, **central**, frontal derecho y dos **laterales** un poco por detrás de ti) más un **subwoofer** para los graves profundos. El «.1» es el subwoofer: solo lleva las notas más graves, así que cuenta como una décima de canal.
- **7.1**: como 5.1, pero los laterales pasan a tus lados y hay dos altavoces más detrás de ti.

El ajuste debe coincidir con lo que tienes de verdad. Si no, el juego y tu equipo no están de acuerdo sobre adónde va cada sonido, y algo se pierde por el camino.

## Cómo funciona

**El juego coloca cada sonido entre altavoces.** De cada sonido conoce la dirección respecto a ti. Lo envía entonces a los dos altavoces que hay a ambos lados de esa dirección, con más fuerza al más cercano. Un helicóptero justo delante suena en el altavoz central. Cuando se mueve a la derecha, pasa poco a poco del central al frontal derecho, luego al lateral derecho, y así alrededor de ti. Eso se llama **panorámica**. La potencia total no cambia, así que el sonido mantiene su volumen mientras se mueve.

**El estéreo solo puede moverse entre izquierda y derecha.** Un sonido detrás de ti acaba en el mismo sitio que uno delante, en el centro. Por eso el estéreo no distingue delante de detrás.

**Los diálogos suelen tener su propio canal.** En 5.1 y 7.1 las voces van al altavoz **central**, así que se oyen claras y delante de ti pase lo que pase alrededor. En estéreo se reparten por igual entre izquierda y derecha, y por eso parecen salir del centro.

**Al subwoofer solo le llega lo más grave.** Las explosiones, los motores y el golpeteo del rotor de un helicóptero se le envían a través de un filtro que deja solo los graves, normalmente por debajo de unos 120 Hz. Apenas oímos de qué dirección vienen sonidos tan bajos, así que un único subwoofer puede estar en cualquier punto de la habitación.

**Cuando el ajuste y el equipo no coinciden:**

- **Más canales que altavoces** (por ejemplo, 7.1 con dos altavoces): los canales que sobran no tienen adónde ir. A menudo Windows o un receptor AV los mezcla en los altavoces que tienes, y eso salva el sonido, pero no su dirección: todo lo que está detrás de ti viene ahora de delante. Si nadie los mezcla, simplemente se pierden. La falta del canal central es la causa clásica de «no oigo los diálogos». La demo muestra este segundo caso, para que veas qué iba en los canales perdidos.
- **Menos canales que altavoces** (por ejemplo, estéreo en 5.1): los altavoces que sobran no reciben nada y se quedan callados. Algunos receptores pueden **ampliar** la mezcla adivinando qué enviarles, pero las direcciones reales del juego ya no están.
- **Modo auriculares en altavoces**: el juego filtra el sonido como si fuera directo a cada oído. Con altavoces, cada oído oye también el otro altavoz y la habitación, así que el filtrado le da un color raro en vez de colocarlo a tu alrededor.
- **Estéreo o envolvente en auriculares**: el estéreo funciona, pero sin delante ni detrás. Los canales envolventes se mezclan en dos, y se pierden otra vez las mismas direcciones. El modo auriculares del juego lo hace mucho mejor.

En la demo, el panel enumera cada canal y dice si suena, se pierde o está callado. Los canales perdidos aparecen en la sala como contornos rojos donde el juego esperaba un altavoz. La demo recrea a tu alrededor cada altavoz de tu equipo con los mismos filtros de oído que Audio espacial, así que con auriculares oyes dónde está cada uno.

## Coste de rendimiento

Ninguno digno de mención. El juego calcula de todos modos la dirección de cada sonido, y repartirlo entre dos, seis u ocho canales son unas pocas multiplicaciones por sonido. El modo auriculares cuesta algo más, porque filtra cada sonido para cada oído, pero incluso eso es diminuto al lado de los gráficos.

## Cuándo usarlo

- **Pon exactamente lo que tienes.** Auriculares para cualquier modelo de auriculares, Estéreo para dos altavoces, un televisor o un portátil, 5.1 o 7.1 solo si de verdad están conectados todos esos altavoces.
- **Comprueba también Windows.** En los ajustes de sonido, la configuración de altavoces de tu dispositivo de salida (Estéreo, 5.1 o 7.1) debe coincidir con la del juego. Muchos juegos la leen de ahí, y si está mal puede recortar canales antes de que el juego tenga nada que decir.
- **En un televisor o una barra de sonido,** usa Estéreo, salvo que de verdad tenga altavoces envolventes. La mayoría de los televisores mezcla de todos modos el envolvente en dos canales.
- **Con auriculares, usa el modo Auriculares del juego**, o Estéreo con el audio espacial activado. No elijas 7.1 para que suene «mejor»: dos oídos no pueden oír ocho canales sin el filtrado que ya hace el modo auriculares.
- **Si los diálogos faltan o se oyen muy flojos,** probablemente se esté perdiendo el canal central. Pon el juego y Windows en la misma configuración, o cambia los dos a Estéreo.
