## Cos'è

Una cinepresa non scatta un'istantanea. Il suo otturatore resta aperto per un breve tempo, spesso metà di ogni fotogramma, e tutto ciò che si muove in quel tempo lascia una scia sull'immagine. A 24 fotogrammi al secondo sono quelle scie a far sembrare fluidi i film: l'occhio collega i fotogrammi sfocati in un unico movimento continuo.

Un gioco disegna ogni fotogramma come un istante perfetto e congelato. Senza aiuto, un oggetto veloce salta semplicemente da una posizione nitida alla successiva. La **sfocatura di movimento** (motion blur) riporta apposta la scia della cinepresa: ciò che si muove in fretta sullo schermo viene allungato lungo il percorso fatto dall'ultimo fotogramma.

L'impostazione di solito si chiama **Sfocatura di movimento** o **Motion Blur**, con Attivato/Disattivato, alcuni livelli o un cursore di intensità. Alcuni giochi la dividono in **Sfocatura della telecamera** (quando giri la visuale) e **Sfocatura degli oggetti** o **Per-Object Motion Blur** (su personaggi, auto e ruote in movimento).

## Come funziona

I giochi moderni sfocano ogni pixel esattamente secondo il suo movimento, usando un **buffer di velocità** (detto anche **vettori di moto**):

1. **Velocità.** Accanto all'immagine normale, il gioco disegna la scena un'altra volta in una seconda texture. Al posto dei colori, ogni pixel salva quanto si è spostato sullo schermo dall'ultimo fotogramma. Per saperlo, il gioco conserva la posizione della telecamera e di ogni oggetto nel fotogramma precedente e le confronta con quelle attuali. La vista «Vettori di moto» della demo mostra questa texture: il colore è la direzione, la luminosità è la velocità.
2. **Riquadri.** Lo schermo viene diviso in piccoli riquadri (64 × 64 pixel nella demo), e per ognuno il gioco trova il movimento più veloce. Ogni riquadro poi guarda anche i vicini. Senza questo passo, un'auto in movimento si sfocherebbe solo dentro il proprio contorno, perché la strada dietro non si muove. Con questo passo, i pixel della strada accanto all'auto sanno che sta passando qualcosa di veloce e ci stendono sopra la scia dell'auto.
3. **Sfocatura.** Ogni pixel legge l'immagine più volte lungo quel movimento (i **campioni**) e fa la media di ciò che trova, pesando ogni lettura per profondità e velocità, così uno sfondo fermo non si stende sopra un oggetto veloce davanti.

L'**intensità** funziona come l'otturatore di una cinepresa: il 100% sfoca tutto il percorso fatto da un oggetto durante il fotogramma, il 50% solo la metà. Troppo pochi campioni per una scia lunga si vedono come copie separate dell'oggetto invece che come una scia morbida, e per questo i livelli più alti di solito aumentano entrambi.

Poiché la sfocatura segue il movimento _tra due fotogrammi_, dipende dagli FPS. A 30 FPS un oggetto si sposta tra un fotogramma e l'altro il doppio che a 60, quindi la scia è lunga il doppio. A 144 FPS si vede appena. Prova l'opzione «30 FPS» nella demo.

I giochi più vecchi spesso avevano solo la **sfocatura della telecamera**, che ricava il movimento di ogni pixel soltanto dalla profondità e dal movimento della telecamera. Costa meno, ma gli oggetti in movimento non si sfocano (o si sfocano in modo sbagliato) quando la telecamera li segue. Per questo i giochi di corse sono stati tra i primi a usare la sfocatura per oggetto: l'auto resta nitida mentre le ruote e il mondo intorno si sfocano.

## Costo in prestazioni

La sfocatura di movimento è un effetto di **post-elaborazione** piuttosto economico, ma non gratis. La scena va disegnata anche nel buffer di velocità (in molti motori succede comunque, perché il **TAA** e gli **upscaler** come DLSS e FSR hanno bisogno degli stessi vettori di moto). Poi vengono i piccoli passaggi sui riquadri e la sfocatura finale, in cui ogni pixel legge l'immagine 2 × campioni volte. Nella demo Alto (16 campioni) significa circa 35 letture di texture per pixel, e le texture aggiuntive occupano qualche megabyte di memoria video.

In un gioco tipico la sfocatura di movimento costa qualche punto percentuale di FPS. I pixel che non si muovono saltano del tutto la sfocatura, quindi un'immagine ferma non costa quasi nulla.

## Quando usarla

- **Attivala a 30 FPS.** Sulle console e sui PC lenti rende molto più gradevole il movimento a scatti. È nata per questo.
- **Con molti FPS, tienila bassa o disattivata.** Da 120 FPS in su il movimento è già fluido, e la sfocatura toglie soltanto dettagli.
- **Disattivala nei giochi competitivi.** Quando ti giri in fretta, la sfocatura nasconde proprio ciò che stai cercando di vedere.
- **Disattivala se ti dà la nausea.** Una forte sfocatura della telecamera è una causa comune di nausea nei giochi. Se il gioco separa telecamera e oggetti, tenere solo quella degli oggetti è una buona via di mezzo.
- **Non disattivarla solo per i fotogrammi.** Il guadagno è piccolo. Disattivala perché non ti piace come appare, non per le prestazioni.
