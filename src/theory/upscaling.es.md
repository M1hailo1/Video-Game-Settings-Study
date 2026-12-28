## Qué es

El **escalado** (upscaling) consiste en que el juego dibuja una imagen más pequeña que tu pantalla y luego la amplía. Menos píxeles son menos trabajo para la tarjeta gráfica y más FPS. El truco está en la ampliación: en lugar de estirar la imagen sin más, los escaladores modernos **reconstruyen** los detalles que faltan.

En el menú lo encontrarás casi siempre con el nombre de la tecnología: **DLSS** (NVIDIA), **FSR** (AMD) o **XeSS** (Intel). En vez de una resolución eliges un nivel de calidad:

| Nivel             | Parte del ancho y del alto | Parte de los píxeles | Dibujado para una pantalla 1440p | Dibujado para una pantalla 4K |
| ----------------- | -------------------------- | -------------------- | -------------------------------- | ----------------------------- |
| Calidad           | 67%                        | 44%                  | 1707 × 960                       | 2560 × 1440                   |
| Equilibrado       | 59%                        | 35%                  | 1506 × 847                       | 2259 × 1271                   |
| Rendimiento       | 50%                        | 25%                  | 1280 × 720                       | 1920 × 1080                   |
| Ultrarrendimiento | 33%                        | 11%                  | 853 × 480                        | 1280 × 720                    |

Las cifras varían un poco de una tecnología a otra. El texto y la interfaz suelen dibujarse a resolución completa, sobre la imagen terminada, así que siguen nítidos.

## Cómo funciona

### Un fotograma: FSR 1

El método inteligente más sencillo mira solo el fotograma actual. Para cada píxel nuevo busca la dirección del borde que pasa por ahí y promedia los píxeles vecinos **a lo largo** de ese borde, no a través de él. Por eso las líneas inclinadas son más suaves que en una imagen estirada. Al final lo afila todo.

Es rápido y funciona en cualquier tarjeta, pero tiene un límite: si un cable fino cayó entre los píxeles y no se dibujó, el método no tiene forma de saber que existe. Mira los radios de la noria en la demo.

### Muchos fotogramas: FSR 2, DLSS y XeSS

De aquí viene el gran salto de calidad. Los detalles que faltan se encuentran en **fotogramas anteriores**:

1. **Jitter de la cámara.** En cada fotograma la cámara se desplaza una parte de un píxel. No lo notas, pero cada fotograma capta puntos ligeramente distintos. Un cable que no se dibujó en este aparecerá en alguno de los siguientes.
2. **Vectores de movimiento.** El juego dice de cada píxel cuánto se ha movido desde el último fotograma. Así sabe el escalador dónde buscar la misma parte de la noria en la imagen antigua. En la demo puedes verlos como colores.
3. **Descartar píxeles antiguos.** A veces el color antiguo ya no vale: algo se ha apartado y ha dejado ver lo que tenía detrás, o ha cambiado la luz. Esos píxeles hay que tirarlos, o dejarán una **estela** fantasma.
4. **Acumular.** Lo que queda se mezcla con el fotograma nuevo. Al cabo de unos diez, la imagen tiene más detalle que cualquiera de ellos por separado.

El tercer paso es el más difícil. Si el escalador tira demasiado poco, aparecen estelas. Si tira demasiado, las líneas finas parpadean y la imagen se queda en lo que se dibujó de verdad. Gira la cámara deprisa en la demo y verás cómo la imagen se deshace un momento.

### Dónde entra la IA

FSR 2 y FSR 3 deciden qué conservar con reglas escritas a mano. DLSS, XeSS y FSR 4 dejan esa decisión a una **red neuronal** entrenada con una enorme cantidad de imágenes. Acierta mejor qué hay que tirar, así que hay menos estelas y las líneas finas son más estables. La red no dibuja el juego de su imaginación. Trabaja con los mismos píxeles, vectores de movimiento y fotogramas antiguos.

Por eso dependen de la tarjeta:

- **DLSS** funciona solo en tarjetas NVIDIA RTX.
- **FSR 1, 2 y 3** funcionan en casi cualquier tarjeta. **FSR 4** necesita oficialmente tarjetas Radeon más nuevas.
- **XeSS** funciona en tarjetas de todas las marcas, pero usa una versión mejor en las Intel Arc.

### DLAA y AA nativo

La misma tecnología puede funcionar sin reducir la resolución. Entonces no da FPS, pero sirve como un anti-aliasing muy bueno. NVIDIA lo llama **DLAA**, y en FSR se llama **AA nativo** (Native AA).

### No es lo mismo que la generación de fotogramas

El escalado completa **píxeles** dentro de un fotograma, y la **generación de fotogramas** intercala fotogramas enteros entre los reales. A menudo están juntos en el menú y comparten nombre (DLSS, FSR), pero son dos ajustes distintos. El escalado además reduce el retraso de entrada, porque los fotogramas reales llegan antes. La generación no.

### Sobre esta demo

La opción FSR 1 sigue el algoritmo que publicó AMD. La opción temporal es **nuestra versión simplificada** con reglas escritas a mano, así que no es DLSS ni FSR 2, que se ven mejor, sobre todo en movimiento. El principio es el mismo.

La escena es pequeña y las tarjetas rápidas apenas la notan. Por eso existe la opción **Juego exigente**, que da trabajo adicional a cada píxel dibujado. Ese trabajo se ajusta a tu tarjeta para que la imagen completa tarde unos 25 ms. A partir de ahí, las diferencias entre niveles se miden de verdad.

## Coste de rendimiento

El propio escalado cuesta algo: normalmente alrededor de un milisegundo o menos en una tarjeta reciente, y más en una antigua o en 4K. Lo que ahorra suele ser mucho más.

- **Si la que limita es la tarjeta gráfica**, el nivel Calidad da a menudo entre un 30 y un 50% más de FPS, y Rendimiento aún más. Donde más se gana es con el trazado de rayos, porque ahí cada píxel es muy caro.
- **Si el que limita es el procesador**, no ganarás casi nada. Tiene el mismo trabajo a cualquier resolución.
- Nunca ganas tanto como sugiere la parte de píxeles, porque algo del trabajo (las sombras, la geometría, el propio escalador) no depende de la resolución.

Suele ocupar unos cientos de megabytes de memoria o menos, para el historial y la red. A cambio, la imagen más pequeña libera un poco.

## Cuándo usarlo

- **Primera opción:** DLSS si tienes una tarjeta RTX, FSR 4 si tu Radeon lo admite y, si no, la versión más nueva de XeSS o FSR que ofrezca el juego. Deja FSR 1 para el final.
- **En una pantalla de 1080p** quédate en Calidad. Rendimiento dibuja ahí solo 960 × 540, y es demasiado poco para reconstruir.
- **En una pantalla de 1440p** Calidad es la opción segura, y Equilibrado si necesitas más.
- **En una pantalla 4K** hasta Rendimiento se ve bien, porque parte de 1080p.
- **Si ya tienes FPS de sobra**, prueba DLAA o AA nativo en vez del TAA normal.
- **Si la imagen queda blanda**, añade un poco de nitidez. Si ves contornos claros alrededor de los objetos, hay demasiada.
- **Si ves estelas** detrás de lo que se mueve, sube un nivel o prueba otro escalador.
- **En juegos competitivos** vienen bien más FPS y menos retraso de entrada, pero comprueba que los rivales lejanos sigan viéndose con claridad.
