## Qué es

Un juego no puede dibujar todo su mundo con la máxima calidad a la vez. Por eso hace dos concesiones:

- **Distancia de dibujado:** hasta dónde se dibujan los objetos.
- **Nivel de detalle** (LOD): hasta dónde se usan los modelos más finos antes de cambiarlos por otros más simples.

Muchos juegos esconden las dos detrás de un único ajuste. En la demo están separadas, para que veas qué hace cada una.

## Cómo funciona

### El mismo objeto en varias versiones

Cada modelo existe en unas cuantas versiones. La más fina es **LOD 0**, y cada una de las siguientes tiene menos triángulos. El roble de la demo empieza con casi 1500 triángulos y acaba con solo dos.

La razón es sencilla: un árbol a medio kilómetro ocupa unos pocos píxeles. Nadie vería allí mil triángulos, pero la tarjeta gráfica tendría que procesarlos igual.

Elige la vista «Niveles» y mueve el control de detalle. Luego activa «Malla» y mira el bosque lejano con los prismáticos.

### Un árbol que es solo una imagen

La versión más simple de un árbol es una imagen plana que siempre se gira hacia ti (un **billboard** o **impostor**). La demo la crea fotografiando de lado su propio modelo más fino. De lejos cuesta notar el truco. Desde arriba es más fácil, porque la imagen solo se tomó de lado.

### Lo que no se dibuja en absoluto

Antes de dibujar, el juego descarta todo lo que no se puede ver:

- **Fuera de la vista:** lo que está detrás de ti o a un lado (frustum culling). En el mapa pequeño, solo tienen color los puntos dentro de la porción blanca.
- **Demasiado lejos:** lo que queda más allá de la distancia de dibujado. Las cosas pequeñas desaparecen antes: las balas de heno de la demo se van a menos de la mitad de la distancia que los árboles.
- **Oculto:** lo que está detrás de un edificio o una colina (occlusion culling). La demo no lo hace, pero muchos juegos sí.

El castillo se dibuja siempre. Los juegos también suelen hacer una excepción con los **puntos de referencia**, para que el jugador sepa adónde ir.

### Las apariciones y cómo se disimulan

Cuando un objeto cruza un límite, aparece de repente o cambia de forma. Eso se llama **pop-in**. Dos trucos habituales lo suavizan:

- **Fundido:** durante un momento se dibujan las dos versiones y se reparten los píxeles. De cerca se ve un patrón fino de puntos.
- **Niebla:** el color de la lejanía esconde el límite. Por eso los juegos antiguos tenían a menudo una niebla extraña.

## Cómo lo llaman los juegos

- **Distancia de dibujado**, **Distancia de visión** o **Distancia de renderizado** es hasta dónde se dibujan las cosas.
- **Nivel de detalle**, **Calidad de LOD**, **Detalle de los objetos** o **Detalle del mundo** es lo finas que son.
- **Distancia de la vegetación** y **Distancia de la hierba** son lo mismo, solo para las plantas y la hierba.
- **Nanite**, en Unreal Engine 5, divide los modelos en grupos pequeños de triángulos y elige por sí mismo el detalle de cada grupo. Por eso nunca se cambia de golpe un modelo entero.

## Coste de rendimiento

- **Procesador:** de medio a alto. Hay que comprobar cada objeto y prepararlo para dibujarlo. Por eso este ajuste suele cargar el procesador más que la mayoría de las opciones gráficas.
- **Tarjeta gráfica:** medio. Más triángulos, más objetos y, sobre todo, más sombras.
- **Memoria:** los modelos más finos y sus texturas tienen que cargarse antes.

El número de triángulos del panel muestra cuánto se ahorra. «Sin simplificar» cuenta los mismos objetos como si todos fueran LOD 0.

## Cuándo usarlo

- **En juegos de mundo abierto**, la distancia de dibujado cambia la impresión más que muchos otros ajustes. Súbela todo lo que puedas.
- **Si los FPS caen cuando miras hacia una ciudad** y bajar la resolución no cambia nada, la causa es probablemente el procesador. Entonces este es el ajuste que hay que bajar.
- **En juegos competitivos**, comprueba qué cambia exactamente. Los juegos suelen dibujar a los jugadores a la misma distancia para todos, pero la hierba y los objetos pequeños pueden desaparecer, y así se ve mejor a los rivales.
- **En una pantalla pequeña o a menor resolución** suele bastar el nivel medio, porque los detalles pequeños a lo lejos no se ven de todos modos.
