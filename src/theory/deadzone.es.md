## Qué es

Al soltarlo, un stick analógico debería quedarse justo en el centro. En la práctica nunca lo hace. Los muelles no son perfectos, y tras meses de juego el stick acaba descansando un poco hacia un lado. El juego no puede distinguirlo de un empujoncito de tu pulgar, así que la cámara empieza a girar sola o el personaje camina sin ti. Eso se llama **deriva del stick** (stick drift).

La **zona muerta** es un área pequeña alrededor del centro del stick en la que el juego ignora todo movimiento. Si el stick descansa dentro, no pasa nada. El juego solo empieza a reaccionar cuando lo empujas más allá del borde.

El ajuste suele ser un control deslizante, a menudo separado para el stick izquierdo (movimiento) y el derecho (cámara). Una zona pequeña te da más precisión, pero puede dejar ver la deriva. Una grande disimula incluso un stick muy gastado, pero tienes que empujar más antes de que pase algo.

## Cómo funciona

El mando informa de la posición de cada stick con dos números, izquierda–derecha y arriba–abajo, de -100% a 100%. El juego los pasa por la zona muerta antes de usarlos.

**La forma.** Hay dos maneras habituales de decidir qué cuenta como «cerca del centro»:

- **Radial (redonda).** El juego mide lo lejos que está el stick del centro, en cualquier dirección. Todas se comportan igual. Es la mejor opción para apuntar.
- **Axial (por eje).** Cada dirección se comprueba por separado: si el stick está solo un poco arriba o abajo, esa parte se descarta. La zona parece una cruz. Un empujón casi horizontal se vuelve perfectamente horizontal, así que los movimientos un poco inclinados **se pegan a los ejes**. Es útil para andar recto, pero estorba al seguir un blanco en diagonal. Mira el rastro turquesa de la demo mientras el stick da vueltas en círculo.

**Qué pasa en el borde.** Con una zona del 25%, la primera inclinación que nota el juego es del 25%. Si usara ese número tal cual, la cámara saltaría de estar quieta a un cuarto de su velocidad, y apuntar despacio y con finura sería imposible. Por eso los buenos juegos **reescalan** lo que queda: el borde de la zona pasa a ser 0% y la inclinación máxima sigue siendo 100%. El gráfico de la demo muestra la diferencia: una línea que empieza en cero, o una con un escalón.

**Zona muerta exterior.** Algunos juegos tienen una segunda zona en el otro extremo. Un stick gastado quizá nunca llegue al 100%, así que todo lo que pase del 95% más o menos cuenta como inclinación máxima. Si no, nunca podrías girar o correr a toda velocidad. La demo no la incluye.

**Por qué aparece la deriva.** La mayoría de los mandos lee el stick con sensores pequeños en los que un contacto se desliza por una pista resistiva (**potenciómetros**). La pista se desgasta y entra polvo, así que la lectura se aleja del centro. Los sticks más nuevos de **efecto Hall** y **TMR** miden el campo de un imán sin contacto, así que no hay nada que se desgaste de esa manera. Aun así necesitan una zona muerta pequeña, porque el muelle tampoco es perfecto.

**La demo** usa tres sticks inventados que descansan a un 3%, un 12% y un 22% del centro. El pulgar simulado lo suelta, le da un toquecito, lo empuja casi de lado y luego da una vuelta en círculo. Si conectas un mando real y mueves su stick derecho, la demo lo lee directamente, así que puedes ver dónde descansa el tuyo.

## Coste de rendimiento

Ninguno. Son unos cuantos cálculos por fotograma con dos números.

Eso sí, puede afectar a lo rápido que **se siente** el juego. Con una zona muerta grande, tu pulgar tarda un momento más en salir de ella, así que cada movimiento empieza un poco más tarde.

## Cuándo usarla

- **Busca el valor más pequeño sin deriva.** Suelta el stick y baja la zona muerta hasta que la cámara empiece a moverse sola; luego súbela un 2 o un 3%. Ese es el mejor valor para tu mando.
- **Mando nuevo:** suele bastar entre el 5 y el 10%.
- **Mando con años:** entre el 10 y el 20%. Si necesitas más de un 25% más o menos, toca limpiar, reparar o cambiar el stick.
- **Shooters:** mantén la zona del stick derecho lo más pequeña que puedas. Apuntar se compone de movimientos mínimos, y son justo los que elimina una zona muerta.
- **Stick izquierdo:** puede ser mayor, porque andar exige menos precisión que apuntar.
- **Vuelve a comprobarla cada pocos meses.** Los sticks se gastan despacio, así que un valor que el año pasado era correcto puede no bastar hoy.
