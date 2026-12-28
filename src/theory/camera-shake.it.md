## Cos'è

Questa impostazione cambia quanto la telecamera si muove da sola, senza il tuo mouse. Dietro ci sono due effetti diversi:

- **Scosse della visuale**: un breve sobbalzo dopo un'esplosione, un colpo o uno sparo.
- **Dondolio della testa**: un'oscillazione continua al ritmo dei passi, soprattutto nei giochi in prima persona.

Entrambi servono a dare impatto. Un'esplosione che non muove l'immagine sembra debole, e camminare senza dondolio sembra scivolare.

## Come funziona

### Un impatto che si smorza

Il gioco ricorda un solo numero: la forza dell'impatto. Un'esplosione lo alza, e poi torna lentamente a zero. Un'esplosione vicina aggiunge più di una lontana.

La demo eleva quel numero al quadrato prima di muovere la telecamera. I colpi piccoli restano piccoli, e una scossa forte finisce dolcemente. Nel grafico la linea tratteggiata mostra il limite e quella continua dove si trova davvero la telecamera.

### Movimento o rotazione

La telecamera può **spostarsi** o può **ruotare**, e la differenza è grande:

- Uno spostamento di 9 cm sposta un bersaglio a 20 metri degli stessi 9 cm. Lo vedi appena.
- Una rotazione di soli 2,6 gradi sposta lo stesso bersaglio di circa 90 cm.

Per questo la rotazione sembra molto più forte e disturba molto di più la mira. Attiva «Mirino», scegli prima un tipo e poi l'altro, e confronta la riga «Errore a 20 m».

### Perché alcune scosse sembrano scadenti

Il modo più facile è far saltare ogni volta la telecamera in un punto casuale. L'immagine allora sfarfalla, e gli occhi non riescono a seguirla.

Un modo migliore è il **rumore continuo** (per esempio il rumore di Perlin). È altrettanto imprevedibile, ma i valori vicini si somigliano, quindi la telecamera scivola invece di saltare.

### Il dondolio a passo

Due passi formano un ciclo. In quel tempo la testa scende e sale due volte, ma va a sinistra e a destra una volta sola. Il gioco usa quindi due onde, una veloce il doppio dell'altra.

Il ritmo dipende dalla distanza percorsa, non dal tempo. Per questo il dondolio accelera da solo quando corri e si calma quando ti fermi.

### Perché ad alcuni dà la nausea

Gli occhi vedono la testa che oscilla, mentre l'orecchio interno segnala che sei seduto e fermo. Il cervello riceve due messaggi opposti, e alcune persone provano nausea. Dà più fastidio ciò che dura, e il dondolio della testa è proprio così.

Quando cammini davvero, il dondolio lo noti appena, perché gli occhi correggono il movimento della testa. Gli uccelli lo fanno con tutta la testa: guarda il canarino nella gabbia. La gabbia e il corpo oscillano, ma la testa resta al suo posto.

Un **punto al centro dello schermo** aiuta alcune persone, perché dà agli occhi qualcosa che resta fermo.

## Come lo chiamano i giochi

- **Camera Shake** o **Screen Shake** sono le scosse.
- **Head Bob**, **Camera Bob** o **Camera Sway** sono il dondolio.
- **Camera Movement** o **Reduce Motion** a volte cambiano entrambi insieme.
- **Weapon Bob** è l'oscillazione dell'arma tra le mani. Spesso resta anche quando il dondolio della visuale è disattivato, come la gabbia nella demo.
- **Persistent Dot** o **Center Dot** è il punto al centro, di solito tra le opzioni di accessibilità.

## Costo in prestazioni

Nessuno. La telecamera viene comunque posizionata a ogni fotogramma, e questo aggiunge solo qualche calcolo. Cambialo per stare meglio, non per avere più fotogrammi.

## Quando usarlo

- **Se i giochi ti danno la nausea,** disattiva prima il dondolio, poi le scosse. Aiutano anche un campo visivo più ampio e la sfocatura di movimento disattivata.
- **Nei giochi competitivi,** disattiva tutto quello che puoi. Un bersaglio si segue meglio quando l'immagine è ferma.
- **Nei giochi narrativi e horror,** tieni almeno un livello basso, perché l'impatto fa parte del gioco.
- **Se il gioco ha un solo cursore,** il 30-40 per cento è un buon inizio: senti i colpi, e l'immagine resta leggibile.
