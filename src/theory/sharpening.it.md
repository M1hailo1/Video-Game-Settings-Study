## Cos'è

I giochi moderni spesso sembrano un po' morbidi. L'anti-aliasing che mescola più fotogrammi (TAA) impasta i dettagli fini, e l'upscaling disegna il gioco a una risoluzione più bassa e lo allarga. La **nitidezza** (sharpening) cerca di riportare la definizione: i bordi diventano più chiari, e testo, foglie e mattoni risaltano di più.

È importante sapere cosa non può fare. La nitidezza non recupera i dettagli persi. Rende solo più grandi le differenze tra pixel vicini, e l'occhio le legge come un'immagine più nitida. Se le lettere di un cartello si sono fuse in una macchia grigia, otterrai una macchia più contrastata.

Nel menu si chiama **Nitidezza** o **Sharpening**, quasi sempre un cursore da 0 a 100. Puoi trovarla anche come **FidelityFX CAS**, tra le opzioni di DLSS e FSR, o nel driver della scheda video, dove funziona in ogni gioco.

## Come funziona

È un **effetto di post-elaborazione** che confronta ogni pixel con i vicini. Se il pixel è più chiaro di loro, diventa ancora più chiaro, e se è più scuro, ancora più scuro. Dove tutti i pixel sono uguali non succede nulla.

### Nitidezza semplice

La ricetta classica ha un nome strano, **unsharp mask** (maschera di contrasto), perché usa un'immagine sfocata per ottenerne una più nitida:

1. Calcola una versione leggermente sfocata: per ogni pixel, la media tra lui e gli 8 pixel intorno.
2. La sottrae dall'originale. Resta proprio ciò che la sfocatura ha distrutto: bordi e dettagli fini.
3. Somma di nuovo quella differenza all'originale, moltiplicata per l'**intensità**.

La vista «Solo la modifica» della demo mostra quella differenza: il grigio è dove non cambia nulla, e i pixel più chiari e più scuri sono quelli modificati.

Il problema è che spinge i bordi forti quanto quelli deboli, anche se non ne hanno bisogno. Intorno compaiono contorni chiari e scuri, chiamati **aloni** (o **ringing**). Scegli «Semplice» e «Alto» e guarda le lettere sotto la lente.

### Nitidezza adattiva

Il **CAS** (Contrast Adaptive Sharpening), che AMD ha reso disponibile a tutti nel 2019, controlla prima quanto è già grande la differenza intorno a un pixel. Per ogni pixel trova il vicino più scuro e quello più chiaro e calcola quanto spazio resta fino al nero e al bianco:

- Con poco contrasto, come sui mattoni o sulla stoffa, c'è molto spazio, quindi interviene molto.
- Su un bordo forte, come lettere nere su carta bianca, non c'è quasi spazio, quindi lo tocca appena.

Così i dettagli deboli emergono e i bordi restano senza aloni. Nella versione della demo bastano 5 letture per pixel, meno della nitidezza semplice. Oggi questo metodo o uno simile si trova nella maggior parte dei giochi.

## Costo in prestazioni

Molto piccolo. È un passaggio sullo schermo con 5-9 letture per pixel e senza memoria aggiuntiva significativa. Su qualsiasi scheda video recente è una piccola frazione di millisecondo.

Per questo la nitidezza è così popolare insieme all'**upscaling**: disegnare al 67% della risoluzione in ogni direzione significa meno della metà dei pixel, e la nitidezza restituisce quasi gratis parte dell'impressione di definizione. Nella demo imposta l'immagine di partenza al 67% e confrontala con il 100%.

Ha anche effetti collaterali. Rafforza tutto, compresi il rumore, la grana e i bordi seghettati, quindi un'immagine brutta può diventare ancora più nervosa, soprattutto in movimento.

## Quando usarla

- **Con l'upscaling o il TAA** attivala a un valore basso o medio. È fatta per questo.
- **A risoluzione nativa senza TAA** di solito non serve, l'immagine è già nitida.
- **Attento agli aloni.** Se vedi contorni chiari intorno agli oggetti scuri, o se foglie ed erba sfarfallano mentre cammini, abbassala.
- **Non applicarla due volte.** Se il gioco, l'upscaler e il driver rendono tutti più nitida l'immagine, il risultato è aspro. Lasciane attivo uno solo.
- **Nei giochi competitivi** molti la alzano, perché i nemici lontani risaltano meglio sullo sfondo.
- **Insieme alla grana** è meglio scegliere una delle due, perché la nitidezza rafforza il rumore se viene applicata dopo la grana.
