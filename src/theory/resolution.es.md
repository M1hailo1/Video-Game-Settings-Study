## Qué es

Tu pantalla es una cuadrícula de puntos diminutos llamados **píxeles**. Un monitor de 1920×1080 (Full HD) tiene unos 2 millones, y uno de 3840×2160 (4K), más de 8 millones. En cada fotograma, el juego tiene que calcular un color para cada uno.

La **resolución** es el tamaño de la imagen que entrega el juego. La **escala de renderizado** (también _escala de resolución_ o _resolución 3D_) permite que el juego dibuje el mundo 3D a otro tamaño, normalmente en porcentaje:

- **100%**: el mundo se dibuja a la resolución propia (_nativa_) de tu pantalla. Un píxel dibujado por cada píxel de la pantalla.
- **Menos del 100%**: el mundo se dibuja más pequeño y luego se estira hasta llenar la pantalla. Al 50% en una pantalla de 1080p, el juego solo dibuja 960×540.
- **Más del 100%**: el mundo se dibuja más grande que tu pantalla y luego se reduce. Se llama **supersampling**.

La mayoría de los juegos mantiene los menús y el HUD a resolución nativa, así que el texto se lee aunque el mundo 3D esté borroso.

## Cómo funciona

Dibujar un fotograma tiene dos partes grandes: procesar la forma de los objetos (geometría) y dar color a cada píxel que cubren (sombreado). Lo que más cuesta suele ser el sombreado, porque la iluminación, las sombras y las texturas se calculan **por píxel**.

Cuando baja la escala de renderizado, la GPU tiene menos píxeles que sombrear. La imagen pequeña terminada se **escala** después al tamaño de la pantalla. La forma más sencilla es mezclar los píxeles vecinos (_filtrado bilineal_, la opción «Suave» de la demo), que da un aspecto blando. La otra opción básica es agrandar cada píxel («Nítido»), que conserva los bordes duros pero se ve a bloques. Los detalles pequeños pueden desaparecer del todo: en la demo, lo primero que se pierde son las últimas filas del panel de letras y los cables finos del tendido eléctrico.

El supersampling hace lo contrario. La GPU dibuja, por ejemplo, 4 píxeles por cada píxel de la pantalla y los promedia. Los bordes y las líneas finas quedan muy suaves, y por eso es una de las formas de anti-aliasing más antiguas y con mejor resultado.

Los escaladores modernos como **DLSS**, **FSR** y **XeSS** son una versión mucho más lista. Usan información de fotogramas anteriores (y, en algunos casos, IA) para reconstruir el detalle, así que una escala del 67% puede verse casi como la nativa. Tienen su propia página.

## Coste de rendimiento

El número de píxeles crece con el **cuadrado** de la escala, porque cambian tanto el ancho como el alto:

| Escala de renderizado | Píxeles por dibujar |
| --------------------- | ------------------- |
| 50%                   | 25%                 |
| 75%                   | alrededor del 56%   |
| 100%                  | 100%                |
| 150%                  | 225%                |
| 200%                  | 400%                |

Así que una escala del 50% es solo una cuarta parte del trabajo, y una del 200%, cuatro veces más. En la práctica los FPS no cambian exactamente en esa medida, porque parte del trabajo (la geometría, la lógica del juego, lo que hace la CPU) no depende del número de píxeles. Aun así, la escala de renderizado suele ser **el ajuste que más influye en los FPS**.

Si al bajarla los FPS apenas cambian, la GPU no es lo que limita: el procesador (CPU) está frenando el juego, y otros ajustes tampoco ayudarán mucho.

## Cuándo usarla

- **Bájala** cuando un juego va demasiado lento y nada más ayuda. Prueba primero con 75-85%: en una pantalla de alta resolución el desenfoque a menudo cuesta notarlo.
- **Prefiere un escalador** (DLSS / FSR / XeSS) a una escala baja sin más, si el juego lo tiene. Acelera de forma parecida con una imagen mucho mejor.
- **Súbela por encima del 100%** si a tu GPU le sobra potencia, por ejemplo en juegos antiguos. Elimina los dientes de sierra y los parpadeos mejor que la mayoría de los modos de anti-aliasing.
- **Mantén nativa la resolución de salida.** Si pones el propio juego a menos resolución que tu monitor, es el monitor quien estira la imagen, y suele verse peor que bajando la escala de renderizado, porque también se emborronan los menús y el texto.
