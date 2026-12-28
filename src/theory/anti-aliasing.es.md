## Qué es

Una pantalla es una cuadrícula de píxeles, y cada píxel solo puede mostrar un color. Cuando el borde de un objeto cruza esa cuadrícula en diagonal, cada píxel del camino tiene que elegir: ¿es objeto o es fondo? El resultado es una escalera de saltos bruscos en vez de una línea limpia. Esos escalones se llaman **dientes de sierra**, y el efecto se llama **aliasing**.

En movimiento es peor. Cuando el objeto o la cámara se mueven, los escalones saltan de píxel en píxel, así que los bordes parecen hormiguear y los objetos finos (cables, vallas, hierba, barandillas lejanas) parpadean o se rompen en trocitos. En muchos juegos ese parpadeo distrae más que los propios escalones.

**Anti-aliasing** (AA) es el nombre de todas las técnicas que esconden esos escalones. Los juegos suelen ofrecer varias, con nombres cortos como FXAA, SMAA, MSAA o TAA.

## Cómo funciona

La raíz del problema es que un píxel se comprueba en **un solo punto**, su centro. Lo que cubre ese punto decide el color de todo el píxel. Todos los métodos comprueban más puntos por píxel o adivinan lo que habrían mostrado.

**Supersampling (SSAA)** es el más sencillo y el mejor: dibuja toda la imagen a una resolución mayor (por ejemplo, con 4 veces más píxeles) y la reduce promediando. Cada píxel recibe varias muestras, así que los bordes se convierten en degradados suaves. También es el más caro, y por eso sobrevive sobre todo como escala de renderizado por encima del 100% (mira la página de Resolución).

**MSAA (Multisample AA)** es un atajo ingenioso que las GPU hacen por hardware. Comprueba 2, 4 u 8 puntos por píxel para averiguar _qué parte_ del píxel cubre un triángulo, pero calcula la iluminación una sola vez por píxel. Así solo trabaja de más en los bordes de los objetos. Sus puntos débiles: no puede suavizar bordes que vienen de dentro de una textura (como la valla de alambre de la demo, que es una imagen plana con agujeros recortados) y no ayuda con los brillos que parpadean. Además se lleva mal con el _deferred rendering_, una técnica que usa la mayoría de los juegos modernos, así que está desapareciendo de los nuevos.

**FXAA (Fast Approximate AA)** trabaja en cambio sobre la imagen terminada. Busca los sitios donde el brillo cambia de golpe y desenfoca a lo largo de ellos. Es baratísimo y funciona con todo, incluida la valla, pero no distingue un borde dentado de un detalle fino, así que también suaviza el texto y las texturas.

**SMAA (Subpixel Morphological AA)** también trabaja sobre la imagen terminada, pero es más listo: reconoce la forma de los escalones (formas de L, Z y U) y mezcla solo donde hay un borde real. Da un resultado más limpio que FXAA y con menos desenfoque, por un coste algo mayor.

**TAA (Temporal AA)** reparte las muestras extra a lo largo del **tiempo**. En cada fotograma la cámara se desplaza una fracción mínima de píxel (se llama _jitter_), así que cada fotograma comprueba un punto distinto dentro de cada píxel. El fotograma nuevo se mezcla con el resultado anterior y, al cabo de unos pocos, cada píxel ha promediado muchas muestras, casi como con supersampling y casi gratis. Lo difícil es el movimiento: cuando algo se mueve, los fotogramas antiguos lo muestran en otro sitio. Los juegos usan _vectores de movimiento_ (cuánto se ha movido cada píxel) para seguir a los objetos y descartan los colores antiguos que ya no encajan. Cuando eso falla aparece el **ghosting** (estelas tenues detrás de lo que se mueve) y una imagen más blanda en general. El TAA de la demo no tiene vectores de movimiento, así que emborrona el molino más de lo que lo haría un juego.

TAA es la base de los **escaladores** modernos (DLSS, FSR, XeSS): usan ese mismo historial con jitter para reconstruir una imagen nítida a partir de otra más pequeña. En muchos juegos nuevos el escalador _es_ el ajuste de anti-aliasing. Tienen su propia página.

## Coste de rendimiento

| Método      | Coste                     | Calidad                                              |
| ----------- | ------------------------- | ---------------------------------------------------- |
| Desactivado | ninguno                   | bordes dentados que parpadean                        |
| FXAA        | muy bajo                  | bordes suaves, pero toda la imagen se ablanda        |
| SMAA        | bajo                      | bordes limpios, poco desenfoque, no ayuda al mover   |
| TAA         | bajo                      | muy suave, también en movimiento; blando, ghosting   |
| MSAA 2x-8x  | de medio a alto           | bordes nítidos y limpios; se le escapan las texturas |
| SSAA / 200% | muy alto (4× más trabajo) | el mejor, lo suaviza todo                            |

El coste de MSAA crece con el número de muestras y con la resolución, porque la GPU tiene que guardar cada muestra: 8x significa ocho veces más memoria para la imagen. FXAA, SMAA y TAA cuestan más o menos lo mismo en cualquier nivel, una fracción de milisegundo en una GPU moderna. Mira el tiempo por fotograma en la demo mientras cambias de método (con «Ampliar píxeles» en No, para ver el coste real).

## Cuándo usarlo

- **Usa TAA** (o el escalador del juego: DLSS, FSR o XeSS) en la mayoría de los juegos modernos. Muchas veces están construidos en torno a él: el pelo, la vegetación y algunos efectos de luz están pensados para que TAA los suavice y se ven rotos sin él. Si la imagen queda demasiado blanda, busca un control de **Nitidez**.
- **Usa MSAA 4x** en los juegos antiguos o sencillos (y en muchos de carreras y de VR) que lo ofrezcan, si tu GPU puede con él. Es la opción más nítida.
- **Usa SMAA** si no te gustan el desenfoque y el ghosting de TAA, por ejemplo en shooters competitivos rápidos. **FXAA** es el último recurso para equipos modestos.
- **Desactívalo** solo en pantallas de muy alta resolución (4K en un monitor pequeño), donde los píxeles son tan pequeños que casi no se ven los escalones, o cuando necesites hasta el último fotograma.
- **No acumules métodos** sin motivo: FXAA encima de TAA solo añade más desenfoque.
