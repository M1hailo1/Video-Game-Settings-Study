## Qué es

La primera vez que los abres, muchos juegos muestran una pantalla negra con un logotipo y dicen: «Mueve el control hasta que el logotipo apenas se vea». Lo piden porque cada pantalla es distinta, y también la luz de cada habitación. Una escena que para el artista del estudio es misteriosamente oscura puede ser un simple rectángulo negro en tu monitor.

El control suele llamarse **Brillo** o **Gamma**, y los nombres se confunden a menudo: lo que un juego llama Brillo casi siempre es la gamma. La diferencia importa, porque no le hacen lo mismo a la imagen. Algunos juegos ofrecen también **Contraste**.

## Cómo funciona

Cada píxel tiene un tono entre 0 (negro) y 1 (blanco). Estos ajustes cambian ese número justo antes de que la imagen vaya al monitor. El gráfico de la demo lo muestra: abajo está el tono que dibujó el juego, y a la izquierda, en qué se convierte. La línea discontinua significa «sin cambios».

### Gamma

La gamma eleva el tono a una potencia. El negro (0) y el blanco (1) se quedan donde están y se mueve todo lo que hay **en medio**. Con una gamma más alta la línea se curva hacia arriba y los tonos oscuros son los que más se aclaran: ves dentro de las sombras y el cielo no se quema.

El nombre viene de los antiguos monitores de tubo. Si les enviabas la mitad de la señal, no daban la mitad de la luz, sino más o menos una quinta parte, porque la luz seguía a la señal elevada a unos **2,2**. Desde entonces las imágenes se guardan teniendo eso en cuenta. Resultó además ser útil, porque nuestros ojos distinguen mucho mejor los tonos oscuros que los claros, y así más de los 256 niveles se dedican a los oscuros.

En la demo, 1 significa «sin cambios» y un número más alto es más claro. Algunos juegos muestran en cambio el valor del monitor, normalmente 2,2, y ahí un número más alto puede dar una imagen **más oscura**. Lo mejor es fiarte de tus ojos.

### Brillo

El brillo de verdad suma lo mismo a todos los tonos, así que toda la línea sube o baja. El negro deja de ser negro y se vuelve gris, y los tonos más claros chocan con el techo: todo lo que pasaría de 1 se convierte en el mismo blanco, y desaparecen las nubes de la puerta. Eso se llama **recorte**. En sentido contrario les pasa lo mismo a los tonos oscuros, que se vuelven negro puro.

### Contraste

El contraste aleja los tonos del centro: los oscuros se oscurecen y los claros se aclaran. Un poco da vida a la imagen, y mucho corta los dos extremos. Por debajo del 100% todo queda gris y plano.

Los números bajo las opciones muestran cuántos píxeles se han perdido en cada extremo. Un detalle que ha acabado en negro o blanco puros ya no lo recupera nada, ni siquiera el monitor.

### Por qué importa la habitación

Una pantalla no puede mostrar nada más oscuro que la luz que se refleja en ella. En una habitación oscura, el negro es negro de verdad. Si el sol da en la pantalla, el reflejo tapa los tonos más oscuros y, con ellos, todo lo que se esconde en las sombras. Elige «Soleada» en la demo e intenta encontrar a los tres guardias. Por eso un ajuste perfecto de noche es demasiado oscuro de día.

### Cómo funciona la calibración

El logotipo está dibujado con un tono apenas por encima del negro. Si no lo ves, tu pantalla y tu habitación se tragan los tonos oscuros, así que hay que subir la gamma. Si lo ves con claridad, las sombras son demasiado claras y el juego pierde su atmósfera. «Que apenas se vea» es el punto en el que no se pierde nada y el negro sigue siendo negro.

## Coste de rendimiento

Ninguno. Es un cálculo mínimo por píxel, que el juego hace de todos modos al preparar la imagen para la pantalla. Ninguno de estos ajustes cambia los FPS.

El único coste es de calidad, y solo si te pasas. Una pantalla normal tiene 256 niveles por color, así que las partes oscuras muy aclaradas pueden mostrar franjas (**banding**), porque unos pocos niveles se han estirado sobre un rango amplio.

## Cuándo usarlo

- **Ajusta primero el monitor** y después el juego. Si el propio monitor está mal ajustado, todos los juegos se verán mal.
- **Haz la calibración a la hora y con la luz con las que sueles jugar**, y repítela si cambia la habitación.
- **Si se ve demasiado oscuro, sube la gamma**, no el brillo. Verás dentro de las sombras sin convertir el negro en gris.
- **En juegos competitivos** muchos suben la gamma más de lo que quería el artista, para que nadie se esconda en la oscuridad. Queda más feo, pero ayuda.
- **En juegos de terror** resiste la tentación. La oscuridad es parte del juego, y con la gamma alta un sótano aterrador se convierte en un pasillo gris.
- **Si has activado el HDR**, estos ajustes a menudo no se aplican, y el juego tiene otros propios para HDR.
