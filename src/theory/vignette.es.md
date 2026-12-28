## Qué es

Una **viñeta** es una imagen que se oscurece hacia las esquinas. Las fotos antiguas la tienen porque al borde de la imagen llega menos luz que al centro: la luz entra inclinada y algunas partes del objetivo se interponen. Como las franjas de color, es un defecto del que los buenos objetivos modernos se libran casi por completo.

Ha sobrevivido porque es útil. Tu ojo va a la parte más clara de una imagen, así que unas esquinas más oscuras llevan tu atención al centro sin que te des cuenta. Fotógrafos y cineastas la añaden a propósito, y los juegos la han tomado de ellos. También es una señal práctica: muchos juegos oscurecen los bordes cuando te agachas en las sombras, o los vuelven rojos cuando estás a punto de morir.

En el menú se llama **Viñeta** o **Viñeteado**, normalmente solo con Activado y Desactivado, a veces como control. En algunos juegos está escondida en **Posprocesado** o **Efectos de lente**, o ni siquiera tiene ajuste.

## Cómo funciona

Es un **efecto de posprocesado**, y probablemente el más sencillo de toda esta lista:

1. Para cada píxel, el juego calcula la distancia al centro de la pantalla, de modo que sea 0 en el centro y 1 en las esquinas.
2. Convierte la distancia en una cantidad de oscurecimiento. Hasta cierto punto es cero, y a partir de ahí sube suavemente hasta la **intensidad** completa en la esquina.
3. Multiplica el color del píxel por lo que queda. Con una intensidad del 75%, en la esquina solo queda una cuarta parte de la luz.

No se desenfoca ni se mueve nada: cada píxel se queda en su sitio y solo se oscurece. Esa es la diferencia con la aberración cromática, que también crece hacia las esquinas pero te cuesta nitidez.

Lo que puedes cambiar en la demo:

- **Borde.** Una viñeta suave empieza cerca del centro y apenas la notas, solo la sientes. Una dura empieza cerca del borde y parece que miras por un tubo o por unos prismáticos.
- **Forma.** El óvalo sigue la forma de la pantalla y oscurece por igual los cuatro lados. El círculo es lo que da un objetivo real: en una pantalla ancha, los lados izquierdo y derecho están mucho más lejos del centro que la parte de arriba y la de abajo, así que se oscurecen más. En un monitor ultrapanorámico la diferencia es aún mayor.
- **Color.** El negro quita luz. Con el rojo, los píxeles no van hacia el negro sino hacia el rojo, y ese es el conocido aviso de que queda poca vida.

Las buenas implementaciones lo hacen **antes del mapeo de tonos**, sobre las cantidades reales de luz. Así una lámpara muy fuerte cerca del borde sigue siendo brillante, como en una cámara. Si se hace al final, sobre los colores terminados, la lámpara se convierte en una mancha gris apagada.

## Coste de rendimiento

Ninguno que puedas medir. Son unos cálculos por píxel, sin imágenes ni lecturas extra. Los motores lo hacen casi siempre en la misma pasada que el mapeo de tonos y la corrección de color.

Lo que cuesta es **visibilidad**. En las esquinas hay menos luz, y en un juego oscuro lo que esté ahí puede desaparecer. Se ve fácilmente en la demo: el cartel de la izquierda y la persiana cerrada de la derecha se distinguen mucho peor con una viñeta fuerte. Los degradados oscuros también pueden mostrar franjas (**banding**), porque una pantalla tiene pocos niveles para los colores muy oscuros.

## Cuándo usarla

- **En juegos lentos y con historia** déjala activada si te gusta. Una viñeta sutil da profundidad a la imagen y pronto dejarás de notarla.
- **En juegos competitivos** desactívala. Los enemigos vienen por los lados, y ahí quieres toda la luz posible.
- **Si el juego es demasiado oscuro**, quita la viñeta antes de subir el brillo. Más brillo aclara y apaga toda la imagen, y quizá el problema esté solo en las esquinas.
- **En un monitor ultrapanorámico** mira los lados de la pantalla. Si están demasiado oscuros, el juego usa un círculo que no encaja con una imagen tan ancha.
- **No esperes más fotogramas** al quitarla.
- **Los bordes rojos cuando queda poca vida** suelen ser algo aparte que este ajuste no quita, porque te dicen algo importante.
