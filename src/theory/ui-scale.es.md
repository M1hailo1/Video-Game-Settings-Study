## Qué es

Este ajuste cambia el tamaño de todo lo que el juego dibuja sobre la imagen: los menús, el texto, el mapa, los iconos y la barra de vida. En los juegos se llama **Escala de la interfaz**, **Escala del HUD** o **Tamaño del texto**. Algunos tienen un control para todo, y los mejores separan el texto del resto de la interfaz.

Es una de las opciones de accesibilidad más pedidas. Ayuda a quien ve mal, pero también a cualquiera que juegue en un televisor o en una pantalla pequeña.

## Cómo funciona

### Por qué el mismo texto a veces es demasiado pequeño

Los desarrolladores hacen el juego sentados cerca de un monitor grande. Cuando la misma imagen acaba en un televisor al otro lado del salón, el texto ocupa la misma parte de la pantalla, pero desde tu asiento toda la pantalla parece más pequeña.

Así que lo que importa no es cuántos píxeles tiene una letra, sino **lo grande que la ve el ojo**. Eso se mide como un ángulo, en **minutos de arco** (1/60 de grado). Una persona con vista normal apenas distingue una letra de 5 minutos de arco, y para leer con comodidad debería tener unos 20. En la demo puedes ver ese número para el texto más pequeño del juego.

El tamaño, la distancia y la pantalla actúan juntos:

- Al doble de distancia, el texto se ve la mitad de grande.
- En una pantalla el doble de grande, se ve el doble de grande.
- Por eso al 100% el texto va bien en un monitor, pero es demasiado pequeño en un televisor a tres metros y en un móvil.

### Cómo crece la interfaz

El juego multiplica el tamaño de cada elemento por el mismo número y luego los vuelve a colocar. Los elementos están **anclados** a los bordes: el mapa se queda en su esquina y crece hacia el centro.

Las letras no se estiran como una imagen, porque quedarían borrosas. El juego las dibuja otra vez al nuevo tamaño, así que siguen nítidas.

### Qué pierdes

En la pantalla no hay más sitio. Una interfaz mayor tapa más parte del juego, y en un menú caben menos objetos, así que tienes que desplazarte más. Los textos largos también pueden salirse de sus cajas si los desarrolladores no lo han probado. Es un problema habitual en los juegos traducidos, porque una frase en otro idioma puede ser mucho más larga.

### Interfaz y resolución

Si un juego dibuja su interfaz con un número fijo de píxeles, en una pantalla 4K será la mitad de grande que en 1080p. Los juegos recientes la adaptan solos a la resolución, pero en algunos antiguos este control es la única solución. Si bajas la escala de renderizado, la interfaz suele seguir nítida, porque se dibuja aparte a resolución completa.

## Coste de rendimiento

Ninguno que puedas notar. Se dibujan los mismos elementos, solo que más grandes.

## Cuándo usarlo

- **En un televisor** empieza en 150% y auméntalo hasta que puedas leerlo todo recostado.
- **En una consola portátil o un móvil** elige también un tamaño mayor, porque la pantalla es pequeña aunque esté cerca.
- **En un monitor** suele bastar el 100%. Si te sorprendes inclinándote hacia la pantalla, súbelo.
- **En juegos competitivos** muchos eligen una interfaz más pequeña para ver más campo, pero el mapa y la vida tienen que seguir leyéndose de un vistazo.
- **Si el juego no tiene esta opción**, una resolución más baja a veces agranda la interfaz, pero también emborrona la imagen.
