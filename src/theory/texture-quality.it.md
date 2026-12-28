## Cos'è

Una **texture** è un'immagine avvolta intorno a un oggetto 3D: le venature di un tavolo, i mattoni di un muro, l'etichetta di una lattina. La **qualità delle texture** decide quanto sono grandi quelle immagini. I puntini di cui sono fatte si chiamano **texel**, per distinguerli dai pixel dello schermo.

In molti giochi ogni livello in meno dimezza larghezza e altezza, quindi una texture ha quattro volte meno texel. Nella demo funziona così:

| Livello | Texture più grande | Numero di texel | Dimensione compressa in memoria |
| ------- | ------------------ | --------------- | ------------------------------- |
| Basso   | 256 × 256          | 65 mila         | 43 KB                           |
| Medio   | 512 × 512          | 262 mila        | 171 KB                          |
| Alto    | 1024 × 1024        | 1 milione       | 683 KB                          |
| Ultra   | 2048 × 2048        | 4,2 milioni     | 2,7 MB                          |

I grandi giochi arrivano spesso a 4096 × 4096, e una superficie di solito ha bisogno di più texture: una per il colore, una per i piccoli rilievi e una per quanto è lucida. Con migliaia di superfici si arriva ai gigabyte.

## Come funziona

### Perché quasi non tocca gli FPS

Ogni texture è salvata insieme alle sue **mipmap**, una catena di copie più piccole, ognuna la metà della precedente. Per ogni pixel la scheda video sceglie la copia i cui texel sono grandi più o meno quanto il pixel. Ne legge solo pochi, per quanto grande sia l'intera texture.

Per questo abbassare l'impostazione è così semplice: il gioco **non carica le copie più grandi**, e basta. La quantità di lavoro per pixel resta quasi la stessa, cambia solo la memoria.

### Quando si vede la differenza

Più texel aiutano solo se lo schermo ha abbastanza pixel per mostrarli. Se una cassa è larga 300 pixel sul tuo schermo, una texture larga 2048 texel non può apparire migliore di una da 512. Quando ti avvicini e riempie tutto lo schermo, sì.

Attiva **Densità dei texel** nella demo:

- **Rosso:** troppo pochi texel, uno è steso su più pixel e la superficie appare sfocata.
- **Verde:** circa un texel per pixel o poco più, quindi la texture è nitida quanto può esserlo.
- **Blu:** la copia più grande non viene proprio usata. Occupa memoria, ma non puoi vederla.

Anche per questo le texture più grandi hanno più senso in 4K che in 1080p.

### Compressione

Senza compressione ogni texel occupa 4 byte. I giochi usano formati che la scheda video può leggere direttamente, senza prima decomprimere tutta la texture. La demo usa **BC1**: ogni blocco di 4 × 4 texel salva solo due colori, più una scelta per ogni texel tra quei due e due gradini intermedi. Sono 8 byte invece di 64, cioè **8 volte meno**.

Il prezzo sono piccoli errori di colore, più visibili intorno a lettere sottili e colorate. I giochi più recenti usano soprattutto **BC7**, che è migliore ma occupa il doppio della memoria di BC1 (4 volte meno del non compresso).

### Quando la memoria finisce

La scheda video ha una propria memoria veloce (**VRAM**), e le texture la dividono con tutto il resto: modelli 3D, ombre e l'immagine stessa. Quando è piena, il resto va nella normale memoria del computer, che la scheda raggiunge attraverso un collegamento molto più lento. I giochi lo gestiscono in due modi:

- **Scatti.** Il gioco aspetta che la texture necessaria sia copiata, e l'immagine si blocca per un attimo. Se ne manca davvero troppa, gli FPS restano bassi per tutto il tempo.
- **Streaming.** Il gioco mostra subito una copia piccola e la rende più nitida quando arriva quella grande. L'immagine resta fluida, ma muri e cartelli sono sfocati per un secondo o due. Se la memoria è davvero troppo poca, alcuni non diventano mai nitidi.

Provalo: scegli Ultra e una scheda da 4 GB, imposta la telecamera su In movimento e passa da un modo all'altro.

## Costo in prestazioni

Finché ci sta tutto, il costo è **quasi zero**, di solito un punto percentuale o due. Quando non ci sta più, diventa di colpo una delle impostazioni più costose del menu. Non c'è quasi nulla in mezzo.

I numeri nella barra sotto la scena sono un esempio, non misure di un gioco. Nell'esempio le texture occupano il doppio della memoria per livello e non il quadruplo, perché i giochi tengono caricate solo quelle vicine e non ogni texture ha una versione più grande. Come guida approssimativa per i grandi giochi recenti:

| Memoria video | Da dove iniziare                                                 |
| ------------- | ---------------------------------------------------------------- |
| 4 GB          | Basso, a volte Medio                                             |
| 6 GB          | Medio                                                            |
| 8 GB          | Alto in 1080p, con cautela in 1440p                              |
| 12 GB o più   | Ultra nella maggior parte dei giochi, Alto con molto ray tracing |

Le texture più grandi occupano anche più spazio su disco e si caricano più lentamente.

## Quando usarla

- **Imposta il livello più alto che entra nella tua memoria.** È il miglior miglioramento che puoi avere quasi senza perdere FPS.
- **Guarda la barra della memoria nel menu del gioco**, se c'è, e lascia circa 1 GB libero per Windows e gli altri programmi.
- **Se il gioco va a scatti quando ti giri o entri in una nuova zona**, o le texture restano sfocate a lungo, scendi di un livello. In molti giochi la modifica funziona bene solo dopo un riavvio.
- **Se gli FPS sono bassi ma stabili**, abbassare le texture probabilmente non aiuterà. Prova prima con ombre, ray tracing o scala di rendering.
- **Non dimenticare chi altro usa la memoria.** Anche ray tracing, generazione di fotogrammi e una risoluzione più alta hanno bisogno di VRAM, quindi quando li attivi le texture Ultra possono non starci più.
- **Combinala con il filtro delle texture 16x.** Senza, anche le texture migliori sembrano sfocate su pavimenti e strade.
