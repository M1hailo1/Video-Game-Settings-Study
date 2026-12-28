## Qué es

Una **textura** es una imagen que envuelve un objeto 3D: las vetas de una mesa, los ladrillos de una pared, la etiqueta de una lata. La **calidad de texturas** decide lo grandes que son esas imágenes. Los puntos de los que están hechas se llaman **téxeles**, para distinguirlos de los píxeles de la pantalla.

En muchos juegos, cada nivel hacia abajo reduce a la mitad el ancho y el alto, así que una textura tiene cuatro veces menos téxeles. Así funciona en la demo:

| Nivel | Textura más grande | Número de téxeles | Tamaño comprimido en memoria |
| ----- | ------------------ | ----------------- | ---------------------------- |
| Bajo  | 256 × 256          | 65 mil            | 43 KB                        |
| Medio | 512 × 512          | 262 mil           | 171 KB                       |
| Alto  | 1024 × 1024        | 1 millón          | 683 KB                       |
| Ultra | 2048 × 2048        | 4,2 millones      | 2,7 MB                       |

Los juegos grandes llegan a menudo a 4096 × 4096, y una superficie suele necesitar varias texturas: una para el color, otra para los pequeños relieves y otra para lo brillante que es. Con miles de superficies, todo eso suma gigabytes.

## Cómo funciona

### Por qué casi no afecta a los FPS

Cada textura se guarda junto con sus **mipmaps**, una cadena de copias más pequeñas, cada una a la mitad de la anterior. Para cada píxel, la tarjeta gráfica elige la copia cuyos téxeles son más o menos tan grandes como el píxel. Lee de ella solo unos pocos, sin importar lo grande que sea la textura entera.

Por eso bajar el ajuste es tan sencillo: el juego simplemente **no carga las copias más grandes**. El trabajo por píxel sigue siendo casi el mismo, solo cambia la memoria.

### Cuándo se nota la diferencia

Más téxeles solo ayudan si la pantalla tiene píxeles suficientes para mostrarlos. Si una caja mide 300 píxeles de ancho en tu pantalla, una textura de 2048 téxeles no puede verse mejor que una de 512. Cuando te acercas y llena toda la pantalla, sí.

Activa **Densidad de téxeles** en la demo:

- **Rojo:** faltan téxeles, uno se estira sobre varios píxeles y la superficie se ve borrosa.
- **Verde:** más o menos un téxel por píxel o algo más, así que la textura es tan nítida como puede ser.
- **Azul:** la copia más grande ni siquiera se usa. Ocupa memoria, pero no la ves.

Por eso las texturas altas tienen más sentido en 4K que en 1080p.

### Compresión

Sin compresión, cada téxel ocupa 4 bytes. Los juegos usan formatos que la tarjeta gráfica puede leer directamente, sin descomprimir antes toda la textura. La demo usa **BC1**: cada bloque de 4 × 4 téxeles guarda solo dos colores y, para cada téxel, una elección entre esos dos y dos pasos intermedios. Son 8 bytes en vez de 64, es decir, **8 veces menos**.

El precio son pequeños errores de color, más visibles alrededor de letras finas y de colores. Los juegos más nuevos usan sobre todo **BC7**, que se ve mejor pero ocupa el doble que BC1 (4 veces menos que sin comprimir).

### Cuando se acaba la memoria

La tarjeta gráfica tiene su propia memoria rápida (**VRAM**), y las texturas la comparten con todo lo demás: los modelos 3D, las sombras y la propia imagen. Cuando se llena, el resto va a la memoria normal del ordenador, a la que la tarjeta llega por una conexión mucho más lenta. Los juegos lo resuelven de dos maneras:

- **Tirones.** El juego espera hasta que se copia la textura que necesita y la imagen se congela un momento. Si falta demasiada memoria, los FPS se quedan bajos todo el tiempo.
- **Streaming.** El juego muestra enseguida una copia pequeña y la afina cuando llega la grande. La imagen sigue fluida, pero las paredes y los carteles están borrosos uno o dos segundos. Si de verdad hay muy poca memoria, algunos nunca llegan a verse nítidos.

Pruébalo: elige Ultra y una tarjeta de 4 GB, pon la cámara en «En movimiento» y cambia entre las dos.

## Coste de rendimiento

Mientras todo quepa, el coste es **casi nulo**, normalmente un uno o dos por ciento. En cuanto no cabe, se convierte de repente en uno de los ajustes más caros del menú. Apenas hay término medio.

Las cifras de la barra bajo la escena son un ejemplo, no medidas de un juego. En el ejemplo, las texturas ocupan por nivel el doble de memoria y no el cuádruple, porque los juegos solo mantienen cargadas las cercanas y no todas las texturas tienen una versión mayor. Como guía aproximada para juegos grandes recientes:

| Memoria de vídeo | Por dónde empezar                                                  |
| ---------------- | ------------------------------------------------------------------ |
| 4 GB             | Bajo, a veces Medio                                                |
| 6 GB             | Medio                                                              |
| 8 GB             | Alto en 1080p, con cuidado en 1440p                                |
| 12 GB o más      | Ultra en la mayoría de los juegos, Alto con mucho trazado de rayos |

Las texturas más grandes también ocupan más espacio en disco y tardan más en cargar.

## Cuándo usarla

- **Pon el nivel más alto que quepa en tu memoria.** Es la mejor mejora que puedes conseguir casi sin perder FPS.
- **Mira la barra de memoria del menú del juego**, si la tiene, y deja alrededor de 1 GB libre para Windows y otros programas.
- **Si el juego da tirones cuando te giras o entras en una zona nueva**, o las texturas siguen borrosas mucho rato, baja un nivel. En muchos juegos el cambio solo funciona del todo tras reiniciar.
- **Si los FPS son bajos pero estables**, bajar las texturas probablemente no ayude. Prueba antes con las sombras, el trazado de rayos o la escala de renderizado.
- **No olvides lo demás que usa memoria.** El trazado de rayos, la generación de fotogramas y una resolución mayor también necesitan VRAM, así que las texturas en Ultra pueden dejar de caber cuando los activas.
- **Combínala con el filtrado de texturas 16x.** Sin él, hasta las mejores texturas se ven borrosas en suelos y carreteras.
