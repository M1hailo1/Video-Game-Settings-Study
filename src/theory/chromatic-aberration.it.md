## Cos'è

Guarda una foto scattata con un obiettivo economico e ingrandisci un angolo. Il telaio bianco di una finestra contro una parete scura ha un sottile bordo rosso da un lato e uno blu dall'altro. È l'**aberrazione cromatica**, in inglese anche **color fringing**. Per i fotografi è un difetto, e pagano molto per obiettivi che lo evitano.

I giochi fanno il contrario: un'immagine generata non ha un obiettivo, quindi non ha frange, e il gioco le aggiunge apposta. L'idea è che abbiamo visto così tanti film e foto che i piccoli difetti ottici fanno sembrare un'immagine «filmata» e non generata. La usano soprattutto i giochi horror e quelli dall'aspetto sporco o fantascientifico.

Nel menu di solito si chiama **Aberrazione cromatica**, con solo Attivato e Disattivato. Alcuni giochi hanno un cursore per l'intensità, altri la nascondono in **Effetti lente** o **Post-elaborazione** insieme a effetti come la vignettatura e la grana della pellicola.

## Come funziona

Il vetro piega la luce, e piega quella blu un po' più di quella rossa. È così che un prisma crea un arcobaleno. Una lente semplice quindi non può mettere a fuoco tutti i colori nello stesso punto: l'immagine rossa risulta appena più grande o più piccola di quella blu. Al centro le immagini combaciano ancora. Più ci si allontana dal centro, più si separano, e per questo le frange crescono verso gli angoli.

Il gioco copia solo quel risultato. L'aberrazione cromatica è un **effetto di post-elaborazione**, uno shader che agisce sull'immagine finita:

1. Per ogni pixel calcola la direzione e la distanza dal centro dello schermo.
2. Legge la parte **rossa** del colore da un punto un po' più esterno, la parte **verde** dal pixel stesso e la parte **blu** da un punto un po' più vicino al centro.
3. Unisce le tre parti in un solo colore. Dove la zona intorno è tutta dello stesso colore, non cambia nulla. Su un bordo, il rosso e il blu vengono da lati diversi, e compare una frangia colorata.

Nella demo lo spostamento cresce con il **quadrato** della distanza, quindi la maggior parte dello schermo resta pulita: a metà strada verso l'angolo è solo un quarto dello spostamento pieno. I numeri sotto le opzioni lo mostrano per gli angoli, per il centro e per il punto sotto la lente.

### Tre colori o un arcobaleno

Con una lettura per colore, un effetto forte si scompone in tre copie visibili di ogni bordo. La luce vera non è fatta di tre colori ma di uno spettro continuo, quindi le versioni migliori fanno più letture lungo la stessa linea (16 nella demo) e danno a ognuna un colore dal rosso al verde al blu. Il risultato è una scia arcobaleno graduale. Con un effetto leggero i due modi quasi non si distinguono.

### Tutto lo schermo insieme

L'opzione «Tutto lo schermo» sposta i colori della stessa quantità ovunque. Nessun obiettivo normale lo fa, ma è un trucco comune per i momenti speciali: un colpo subito, l'ubriachezza o il veleno, un monitor rotto o un ologramma. Rende tutto più difficile da leggere, anche il centro esatto dello schermo, e per questo i giochi lo usano per un attimo e non di continuo.

## Costo in prestazioni

Quasi nullo. L'effetto è un passaggio sullo schermo con 3 letture per pixel, e anche 16 letture sono poca cosa per qualsiasi scheda video degli ultimi dieci anni. Non richiede memoria video degna di nota, e molti motori lo mettono nello stesso passaggio di vignettatura, grana e tone mapping. Disattivarlo non ti darà più fotogrammi in modo percepibile.

Il vero prezzo è la **nitidezza**. I colori di un pixel vengono da punti diversi, quindi i dettagli fini vicino ai bordi dello schermo si impastano, e soffrono di più il testo e le linee sottili. Si vede nella lente: senza l'effetto il bordo è un gradino netto, con l'effetto il gradino si allarga su più pixel. Va anche contro impostazioni che paghi in prestazioni, come un'alta risoluzione e un buon anti-aliasing.

## Quando usarla

- **Disattivala** se vuoi l'immagine più nitida. È una delle prime impostazioni che molti spengono, e ci perdi solo l'aspetto da film.
- **Nei giochi competitivi** tienila disattivata. I nemici compaiono spesso prima vicino al bordo dello schermo, proprio dove l'effetto impasta di più.
- **Nei giochi lenti e d'atmosfera** dalle una possibilità. Quando è leggera contribuisce all'atmosfera, e gli artisti hanno pensato l'immagine con lei.
- **Disattivala se l'immagine sembra sfocata** e non sai perché, o se ti vengono mal di testa o affaticamento agli occhi. Insieme a sfocatura di movimento, grana e profondità di campo, è tra i soliti sospetti.
- **Se c'è un cursore**, basta un valore piccolo. Quando noti le frange mentre giochi, è troppo forte.
