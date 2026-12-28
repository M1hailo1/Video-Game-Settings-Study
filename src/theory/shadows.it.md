## Cos'è

Le ombre dicono ai tuoi occhi dove si trovano le cose. Senza, un personaggio sembra fluttuare sopra il terreno ed è difficile capire quanto è lontana una cassa o una sporgenza. Creano anche l'atmosfera: un sole basso della sera con ombre lunghe è tutt'altra cosa dal mezzogiorno.

Nella realtà la luce semplicemente non raggiunge i punti dietro un oggetto. Un gioco non può seguire ogni raggio in tempo reale, quindi usa un trucco per capire quali punti il sole può «vedere». La **qualità delle ombre** decide quanto è dettagliato quel trucco. I livelli bassi danno bordi a blocchi e seghettati che formicolano quando si muove il sole o la telecamera. Quelli alti danno bordi puliti, netti o dolcemente sfumati.

L'impostazione di solito si chiama **Qualità delle ombre**, con opzioni da Basso a Ultra. Alcuni giochi la dividono in impostazioni separate, come **Risoluzione delle ombre**, **Ombre morbide** e **Distanza delle ombre**.

## Come funziona

Quasi ogni gioco usa lo **shadow mapping**, che disegna la scena due volte.

1. **Dalla luce.** Il gioco mette una telecamera al posto del sole e disegna la scena da lì. Non salva i colori, solo quanto è lontana la superficie più vicina in ogni pixel. Questa immagine di distanze è la **mappa delle ombre**, una texture per esempio di 2048×2048 pixel. I suoi pixel si chiamano **texel**, come quelli di qualsiasi texture.
2. **Dalla tua telecamera.** Mentre disegna l'immagine normale, il gioco calcola dove finirebbe ogni punto dello schermo nella mappa delle ombre. Se lì la mappa contiene una superficie più vicina, tra il punto e il sole c'è qualcosa, quindi il punto è in ombra.

La **dimensione della mappa** è il numero più importante. La mappa è stesa su tutta l'area che ha bisogno di ombre, quindi ogni texel copre un pezzo di terreno. Nella demo una mappa da 512 su un'area di 50 m dà texel larghi circa 10 cm, e un'ombra non può avere dettagli più piccoli. I bordi diventano scalette, e gli oggetti sottili come i listelli del pergolato si spezzano o spariscono. Ogni passo in su (512, 1024, 2048, 4096) dimezza la dimensione dei texel, e il pannello mostra quanti centimetri copre un texel.

La **distanza delle ombre** lavora contro la dimensione della mappa. Lo stesso numero di texel steso su un'area più grande significa texel più grandi e ombre più sfocate. Oltre quella distanza gli oggetti non hanno ombra, e per questo a volte le ombre «compaiono» mentre ti avvicini. I giochi lo risolvono con le **cascaded shadow maps**: più mappe, una nitida per la zona intorno alla telecamera e altre più grandi e grossolane più lontano. I livelli bassi di solito usano meno cascate e una distanza più breve.

Il **filtro** decide che aspetto ha il bordo dell'ombra:

- **Netto**: una lettura per pixel, quindi un punto è in piena luce o in piena ombra. Si vede il bordo quadrato di ogni texel.
- **PCF (percentage-closer filtering)**: più letture intorno al punto, mediate. Un punto per metà in ombra riceve metà della luce, e questo trasforma le scalette in una breve sfumatura.
- **Morbido**: la stessa idea con letture sparse su un'area più grande. La sfocatura nasconde bene una bassa risoluzione e somiglia di più al sole vero, le cui ombre si ammorbidiscono allontanandosi dall'oggetto. Alcuni giochi vanno oltre con le ombre **PCSS** o **contact-hardening**, che sono nette dove un oggetto tocca il suolo e morbide più lontano, proprio come nella realtà.

Le mappe delle ombre hanno un altro difetto tipico, la **shadow acne**: una superficie si fa ombra da sola per errore, con un motivo a strisce, perché la sua profondità nella mappa a bassa risoluzione è leggermente sbagliata. Per nasconderlo i giochi spostano il confronto di pochissimo dalla superficie (un _bias_). Troppo bias stacca le ombre dagli oggetti, che sembrano fluttuare (_peter-panning_).

## Costo in prestazioni

Le ombre sono una delle impostazioni più costose, per due motivi.

**Ogni luce che crea ombre disegna di nuovo la scena.** Il sole con 4 cascate significa 4 disegni in più di tutta la geometria, a ogni fotogramma. Una lampada che illumina in tutte le direzioni ne richiede 6 (uno per ogni lato di un cubo). Questo costa tempo alla GPU, ma anche al processore, perché ogni oggetto va inviato di nuovo alla GPU. Per questo una distanza delle ombre più breve aiuta anche quando il collo di bottiglia è il processore, per esempio nei grandi mondi aperti pieni di oggetti.

**La mappa delle ombre occupa memoria video.** Nella demo ogni texel occupa 4 byte:

| Livello | Dimensione della mappa | Memoria | Un texel a distanza 25 m | Filtro  |
| ------- | ---------------------- | ------- | ------------------------ | ------- |
| Basso   | 512×512                | 1 MB    | 9,8 cm                   | netto   |
| Medio   | 1024×1024              | 4 MB    | 4,9 cm                   | PCF     |
| Alto    | 2048×2048              | 16 MB   | 2,4 cm                   | PCF     |
| Ultra   | 4096×4096              | 64 MB   | 1,2 cm                   | morbido |

Ogni passo raddoppia la nitidezza ma costa 4 volte più memoria, e un gioco ha una mappa così per ogni cascata e per molte luci. Il filtro morbido ci aggiunge altre letture per pixel. I giochi veri bilanciano questi numeri in modo diverso, ma lo schema è lo stesso: passare da Ultra ad Alto spesso restituisce un bel numero di fotogrammi, mentre la differenza si nota a fatica.

## Quando usarle

- **Alto di solito è il punto giusto.** Ultra aggiunge soprattutto nitidezza che vedi solo stando fermo a cercarla.
- **Abbassa presto le ombre** quando ti servono più fotogrammi, prima della risoluzione o della qualità delle texture. Medio è ancora bello nella maggior parte dei giochi, soprattutto con il filtro morbido.
- **Abbassa la distanza delle ombre** (se il gioco ce l'ha) quando nei giochi a mondo aperto il collo di bottiglia è il processore.
- **Non togliere le ombre** nei giochi competitivi solo per i fotogrammi. Un'ombra dietro l'angolo può tradire un nemico prima che tu lo veda. Alcuni giochi con Basso tolgono le ombre dell'erba e degli oggetti piccoli, e questo può aiutarti a notare chi è sdraiato nell'erba, quindi vale la pena provare entrambi.
- **Morbide o nette** è in parte una questione di gusti. Quelle morbide sembrano più naturali e nascondono una bassa risoluzione, quelle nette mostrano più dettagli.
