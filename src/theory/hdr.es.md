## Qué es

**HDR** (High Dynamic Range) es una imagen con mucha más distancia entre la parte más oscura y la más clara. El sol, una explosión o un letrero de neón pueden brillar de verdad más que una pared blanca, en vez de que todo lo claro acabe igual de blanco. La imagen normal a la que estamos acostumbrados se llama **SDR** (Standard Dynamic Range).

El HDR no es solo un ajuste del juego. Tiene que admitirlo toda la cadena: el juego, el sistema operativo, el cable y, sobre todo, **la pantalla**. Si la pantalla no es lo bastante buena, el HDR puede verse peor que desactivado.

## Cómo funciona

### Nits

El brillo de una pantalla se mide en **nits** (candelas por metro cuadrado). Un monitor normal suele llegar a entre 250 y 400 nits, y las partes más claras de una buena pantalla HDR alcanzan 1000 o más. El mundo real va mucho más allá: una nube al sol tiene unos 10.000 nits, y el sol más de mil millones.

SDR no dice cuántos nits debe tener algo. Solo envía un número de 0 a 255, donde 255 significa «tan blanco como pueda la pantalla». HDR suele usar una curva llamada **PQ**, en la que cada número equivale a una cantidad exacta de nits, hasta 10.000.

### Mapeo de tonos

Por dentro, un juego calcula la luz con diferencias enormes, incluso con el HDR desactivado. Antes de mostrar la imagen tiene que comprimir todo eso a lo que la pantalla puede dar, y eso se llama **mapeo de tonos**.

En SDR hay muy poco margen, así que todo lo claro se apretuja cerca del blanco. En la demo pierdes las formas de las nubes alrededor del sol y los letreros de neón palidecen, porque cada color está ya cerca de su máximo. En HDR hay más espacio arriba, así que el juego solo tiene que comprimir lo más brillante de todo.

Cuanto menos alcanza tu pantalla, antes tiene que empezar la compresión. Por eso los juegos te preguntan el **brillo máximo** de tu pantalla. Si pones demasiado, las partes más claras se convierten en una mancha blanca uniforme. Si pones demasiado poco, desperdicias lo que has pagado.

### Blanco papel

El **blanco papel** es el brillo de una superficie blanca normal, como una hoja de papel, y normalmente también el de la interfaz. Unos 200 nits van bien en la mayoría de las habitaciones. Si es demasiado alto, los menús deslumbran y el sol deja de destacar sobre ellos. En algunos juegos este control solo cambia la interfaz, como en nuestra demo, y en otros aclara toda la imagen.

### Más colores y más pasos

El HDR suele traer dos cosas más:

- **Una gama de colores más amplia.** El rojo, el verde y el azul pueden ser más saturados que los normales (sRGB).
- **10 bits por color** en vez de 8, es decir, 1024 pasos en lugar de 256. Sin eso verías franjas en el cielo, porque los mismos pasos tendrían que cubrir un rango mucho mayor.

En nuestra demo no puedes ver ninguna de las dos, porque muestra una imagen normal.

### HDR10, HDR10+ y Dolby Vision

Son los formatos en los que se envía la imagen. **HDR10** es el básico y lo admite casi todo. **HDR10+** y **Dolby Vision** envían además datos sobre cada escena, para que la pantalla se adapte mejor.

### Por qué a veces el HDR se ve mal

Los monitores baratos a menudo dicen «HDR» solo porque aceptan la señal. La etiqueta **DisplayHDR 400** no exige que la retroiluminación esté dividida en zonas, así que cuando el sol tiene que brillar se aclara toda la pantalla y el negro se vuelve gris. Para un HDR de verdad necesitas **OLED**, donde cada píxel se ilumina por su cuenta, o una pantalla con muchas zonas de retroiluminación (**Mini LED**).

### Sobre esta demo

Una imagen web normal no puede mostrar HDR real en una pantalla SDR, así que esto es una **simulación**. Aquí el blanco de tu pantalla representa 2000 nits, por eso todo se ve más oscuro de lo que es y el blanco SDR parece gris claro. Las relaciones entre las opciones se calculan igual que en un juego. Activa el mapa de luminancia para ver cuántos nits tiene cada parte.

## Coste de rendimiento

Muy pequeño. El juego ya calcula la luz con un rango amplio, así que solo cambia el último paso. La imagen final puede ocupar algo más de memoria. La diferencia suele ser demasiado pequeña para notarla.

Lo que **convierte** un juego SDR a HDR puede costar algo más, sobre todo si usa IA, como RTX HDR. El HDR automático de Windows es más barato.

## Cuándo usarlo

- **Si tienes una pantalla OLED, Mini LED o un televisor con buen HDR**, actívalo. Es una de las mayores mejoras de la imagen que apenas cuesta rendimiento.
- **Si tu monitor solo pone «HDR» o DisplayHDR 400**, compara los dos. Ahí SDR a menudo se ve mejor.
- **Activa el HDR primero en Windows** y después en el juego. Si no, muchos juegos ni siquiera ofrecen la opción.
- **Haz la calibración.** Windows tiene la aplicación gratuita Windows HDR Calibration, y muchos juegos traen su propia pantalla. Pon el brillo máximo real de tu pantalla.
- **Si la imagen está pálida y gris**, probablemente el HDR esté activado en un solo sitio, por ejemplo en Windows pero no en el juego.
- **En juegos competitivos** muchos lo dejan desactivado, porque quieren que la imagen sea siempre igual y que se vea bien en los sitios oscuros.
