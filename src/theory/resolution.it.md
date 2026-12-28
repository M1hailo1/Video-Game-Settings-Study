## Cos'è

Il tuo schermo è una griglia di puntini chiamati **pixel**. Un monitor 1920×1080 (Full HD) ne ha circa 2 milioni, e uno 3840×2160 (4K) più di 8 milioni. A ogni fotogramma il gioco deve calcolare un colore per ciascuno.

La **risoluzione** è la dimensione dell'immagine che il gioco produce. La **scala di rendering** (detta anche _scala della risoluzione_ o _risoluzione 3D_) permette al gioco di disegnare il mondo 3D a una dimensione diversa, di solito in percentuale:

- **100%**: il mondo si disegna alla risoluzione propria (_nativa_) dello schermo. Un pixel disegnato per ogni pixel dello schermo.
- **Sotto il 100%**: il mondo si disegna più piccolo e poi si allarga fino a riempire lo schermo. Al 50% su uno schermo 1080p il gioco disegna solo 960×540.
- **Sopra il 100%**: il mondo si disegna più grande dello schermo e poi si rimpicciolisce. Si chiama **supersampling**.

La maggior parte dei giochi mantiene i menu e l'HUD a risoluzione nativa, quindi il testo resta leggibile anche quando il mondo 3D è sfocato.

## Come funziona

Disegnare un fotogramma ha due grandi parti: elaborare le forme degli oggetti (geometria) e colorare ogni pixel che coprono (shading). Di solito costa di più lo shading, perché luci, ombre e texture si calcolano **per pixel**.

Quando la scala di rendering scende, la GPU ha meno pixel da colorare. L'immagine piccola finita viene poi **ingrandita** alla dimensione dello schermo. Il modo più semplice è mescolare i pixel vicini (_filtro bilineare_, l'opzione «Morbido» della demo), che dà un aspetto morbido. L'altra opzione di base è rendere semplicemente più grande ogni pixel («Netto»), che mantiene i bordi netti ma appare a blocchi. I piccoli dettagli possono sparire del tutto: nella demo i primi a cadere sono le ultime righe del tabellone oculistico e i cavi sottili della linea elettrica.

Il supersampling fa il contrario. La GPU disegna per esempio 4 pixel per ogni pixel dello schermo e ne fa la media. Bordi e linee sottili escono lisci, e questo ne fa una delle forme di anti-aliasing più antiche e più belle.

Gli upscaler moderni come **DLSS**, **FSR** e **XeSS** sono una versione molto più intelligente dell'ingrandimento. Usano informazioni dai fotogrammi precedenti (e in alcuni casi l'IA) per ricostruire i dettagli, quindi una scala del 67% può sembrare vicina alla nativa. Hanno una pagina tutta loro.

## Costo in prestazioni

Il numero di pixel cresce con il **quadrato** della scala, perché cambiano sia la larghezza sia l'altezza:

| Scala di rendering | Pixel da disegnare |
| ------------------ | ------------------ |
| 50%                | 25%                |
| 75%                | circa il 56%       |
| 100%               | 100%               |
| 150%               | 225%               |
| 200%               | 400%               |

Quindi una scala del 50% è solo un quarto del lavoro, e una del 200% ne è il quadruplo. In pratica gli FPS non cambiano esattamente di tanto, perché parte del lavoro (la geometria, la logica di gioco, la parte della CPU) non dipende dal numero di pixel. La scala di rendering resta comunque **l'impostazione che da sola influisce di più sugli FPS**.

Se abbassandola gli FPS cambiano appena, il collo di bottiglia non è la GPU: è il processore (CPU) a frenare il gioco, e anche le altre impostazioni serviranno a poco.

## Quando usarla

- **Abbassala** quando un gioco va troppo lento e nient'altro aiuta. Prova prima con il 75-85%: su uno schermo ad alta risoluzione la sfocatura spesso si nota a fatica.
- **Preferisci un upscaler** (DLSS / FSR / XeSS) a una semplice scala bassa, se il gioco ne ha uno. Dà un'accelerazione simile con un'immagine molto migliore.
- **Alzala sopra il 100%** se la tua GPU ha potenza da vendere, per esempio nei giochi più vecchi. Elimina scalettature e sfarfallio meglio della maggior parte delle modalità di anti-aliasing.
- **Mantieni nativa la risoluzione di uscita.** Se imposti il gioco stesso a una risoluzione più bassa di quella del monitor, è il monitor ad allargare l'immagine, e spesso è peggio che abbassare la scala di rendering, perché si sfocano anche i menu e il testo.
