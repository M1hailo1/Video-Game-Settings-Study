## Qué es

Este ajuste cambia cuánto se mueve la cámara por su cuenta, sin tu ratón. Detrás hay dos efectos distintos:

- **Temblor de cámara**: una sacudida breve tras una explosión, un golpe o un disparo.
- **Balanceo de la cabeza**: un vaivén constante al ritmo de tus pasos, sobre todo en juegos en primera persona.

Los dos existen para dar fuerza. Una explosión que no mueve la imagen parece floja, y andar sin balanceo da la sensación de deslizarse.

## Cómo funciona

### Un impacto que se apaga

El juego recuerda un número: la fuerza del impacto. Una explosión lo sube, y luego vuelve poco a poco a cero. Una explosión cercana suma más que una lejana.

La demo eleva ese número al cuadrado antes de mover la cámara. Los golpes pequeños siguen siendo pequeños y una sacudida grande termina con suavidad. En el gráfico, la línea discontinua muestra el límite y la continua, dónde está de verdad la cámara.

### Desplazarse o girar

La cámara puede **desplazarse** o puede **girar**, y la diferencia es grande:

- Desplazarla 9 cm mueve un blanco situado a 20 metros esos mismos 9 cm. Apenas se nota.
- Girarla solo 2,6 grados mueve el mismo blanco unos 90 cm.

Por eso el giro parece mucho más fuerte y perjudica mucho más a tu puntería. Activa «Mira», elige un tipo y luego el otro, y compara la fila «Desvío a 20 m».

### Por qué algunos temblores parecen cutres

Lo más fácil es que la cámara salte cada vez a un punto al azar. La imagen parpadea y tus ojos no pueden seguirla.

Es mejor el **ruido suave** (el ruido de Perlin, por ejemplo). Es igual de imprevisible, pero los valores vecinos se parecen, así que la cámara se desliza en vez de saltar.

### Balanceo al compás

Dos pasos forman un ciclo. Durante ese ciclo la cabeza baja y sube dos veces, pero va a izquierda y derecha solo una. Por eso el juego usa dos ondas, una el doble de rápida que la otra.

El ritmo depende de la distancia recorrida, no del tiempo. Así el balanceo se acelera solo cuando corres y se calma cuando te paras.

### Por qué marea a algunas personas

Tus ojos ven que la cabeza se balancea, mientras el oído interno informa de que estás sentado y quieto. El cerebro recibe dos mensajes opuestos, y algunas personas sienten náuseas. Lo que más molesta es lo que dura, y eso es justo lo que hace el balanceo.

Cuando andas de verdad apenas lo notas, porque tus ojos corrigen el movimiento de la cabeza. Los pájaros lo hacen con la cabeza entera: mira el canario de la jaula. La jaula y el cuerpo se balancean, pero la cabeza se queda en su sitio.

Un **punto en el centro de la pantalla** ayuda a algunas personas, porque da a los ojos algo que está quieto.

## Cómo lo llaman los juegos

- **Camera Shake** o **Screen Shake** es el temblor.
- **Head Bob**, **Camera Bob** o **Camera Sway** es el balanceo.
- **Movimiento de la cámara** o **Reducir movimiento** a veces cambia los dos a la vez.
- **Weapon Bob** es el balanceo del arma en tus manos. Suele mantenerse aunque el de la cámara esté quitado, como la jaula de la demo.
- **Punto persistente** o **Punto central** es el punto del centro, normalmente entre las opciones de accesibilidad.

## Coste de rendimiento

Ninguno. La cámara se coloca de todos modos en cada fotograma, y esto solo añade unos cálculos. Cámbialo por comodidad, no por los FPS.

## Cuándo usarlo

- **Si los juegos te marean,** quita primero el balanceo y después el temblor. También ayudan un campo de visión más amplio y quitar el desenfoque de movimiento.
- **En juegos competitivos,** quita todo lo que puedas. Es más fácil seguir un blanco cuando la imagen está quieta.
- **En juegos con historia y de terror,** deja al menos un poco, porque esa fuerza es parte del juego.
- **Si el juego solo tiene un control,** entre el 30 y el 40% es un buen comienzo: notas los golpes y la imagen sigue siendo legible.
