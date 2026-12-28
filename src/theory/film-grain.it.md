## Cos'è

I vecchi film e le vecchie foto non sono mai perfettamente uniformi. Guarda da vicino un cielo grigio e vedrai puntini sottili che danzano da un fotogramma all'altro. È la **grana della pellicola**: la pellicola è coperta di minuscoli cristalli che reagiscono alla luce, e dopo lo sviluppo quei cristalli formano l'immagine. Più la pellicola è sensibile, più la grana è grossa, e per questo le scene notturne ne hanno di più.

L'immagine di un gioco non ha pellicola, quindi esce perfettamente pulita. L'impostazione **Grana della pellicola** ci aggiunge sopra un rumore in movimento per farla sembrare registrata con una cinepresa. La usano soprattutto i giochi horror, quelli di guerra e quelli che imitano i vecchi film.

Nel menu è Attivato/Disattivato oppure un cursore per l'intensità. Può anche chiamarsi **Grana** o **Rumore**.

## Come funziona

È un **effetto di post-elaborazione**, uno dei più semplici che ci siano:

1. Per ogni pixel il gioco prende un numero casuale tra -1 e 1. Alcuni giochi lo calcolano, altri lo leggono da una piccola texture di rumore già pronta che si ripete sullo schermo.
2. Moltiplica quel numero per l'**intensità** e lo somma al colore del pixel. Alcuni pixel si schiariscono un po', altri si scuriscono, e in media la luminosità resta uguale.
3. Un attimo dopo fa lo stesso con numeri nuovi, quindi il rumore si muove.

Agisce proprio alla fine, dopo il **tone mapping**, quando l'immagine ha già i suoi colori definitivi. Altrimenti altri effetti, come il bloom o la nitidezza, prenderebbero il rumore come se facesse parte della scena.

Alcuni dettagli decidono se sembra pellicola o un brutto segnale TV:

- **Luminosità.** Sulla pellicola vera la grana si vede di più nei toni scuri e medi e quasi sparisce nel bianco puro. La demo fa lo stesso: confronta la finestra e la porta sotto la lente.
- **Dimensione.** Una grana di un pixel è finissima, e su uno schermo 4K quasi invisibile. Una più grande si vede meglio, ma è più grezza e nasconde più dettagli. Per questo le versioni migliori legano la dimensione della grana a quella dello schermo, non ai pixel.
- **Movimento.** I film si proiettano a 24 fotogrammi al secondo, quindi la loro grana cambia 24 volte al secondo. Se un gioco la cambia a ogni fotogramma a 144 FPS, l'occhio fa la media di più motivi e la stessa grana sembra più debole. E se non si muove affatto, sembra di guardare attraverso una finestra sporca.
- **Colore.** Un rumore uguale per rosso, verde e blu cambia solo la luminosità e somiglia alla pellicola in bianco e nero. Un rumore separato per ogni colore dà puntini colorati, come una foto scattata al buio col telefono.

### Può anche nascondere un difetto

Di solito gli schermi mostrano 256 livelli di ogni colore. In un cielo scuro o nella nebbia non bastano per un passaggio graduale, quindi si vedono larghe strisce, chiamate **banding**. Un po' di rumore spezza i bordi delle strisce e il passaggio torna a sembrare graduale. Questo trucco si chiama **dithering**. Molti giochi ne usano sempre una versione debolissima, anche con la grana disattivata.

## Costo in prestazioni

Praticamente nessuno. È un numero casuale e una somma per pixel, senza immagini aggiuntive e al massimo con una minuscola texture di rumore. Negli FPS non vedrai differenze.

C'è però un costo altrove. Se **trasmetti in streaming o registri** le tue partite, la grana è un lavoro duro per la compressione video: ogni fotogramma è pieno di nuovi dettagli casuali che non si possono prevedere dal precedente. Allo stesso bitrate il video è peggiore, con più blocchi visibili. Neanche i metodi di upscaling come DLSS e FSR amano il rumore, e per questo la grana andrebbe aggiunta dopo di loro.

## Quando usarla

- **È una questione di gusti.** Non cambia né le prestazioni né ciò che succede nel gioco, quindi prova in entrambi i modi e tieni quello che preferisci.
- **Lasciala attiva** nei giochi lenti, bui e d'atmosfera se ti piace l'aspetto da film. Gli artisti spesso ne tengono conto, e rende meno artificiali le superfici molto pulite.
- **Disattivala** se vuoi un'immagine pulita e nitida, o se lo sfarfallio ti stanca gli occhi.
- **Nei giochi competitivi** disattivala. Rumore che si muove nel buio è proprio ciò che non vuoi dove potrebbe esserci un nemico.
- **Disattivala quando fai streaming** o registri, perché il video sarà migliore allo stesso bitrate.
- **Se vedi strisce in un cielo scuro**, un livello basso di grana può aiutare.
