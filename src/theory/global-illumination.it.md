## Cos'è

Nel mondo reale la luce non si ferma quando colpisce una parete. La parete ne assorbe una parte e il resto rimbalza, illuminando il pavimento, il soffitto e tutto ciò che è vicino. Per questo vedi un'intera stanza anche quando il sole ne raggiunge solo un angolo.

La luce rimbalzata porta con sé anche il **colore** della superficie da cui viene. Tieni un foglio bianco accanto a una parete rossa e il foglio diventa rossiccio. Nella demo il busto vicino alla parete fa lo stesso.

**Illuminazione globale** (GI) è il nome comune delle tecniche che calcolano questa luce rimbalzata.

## Come funziona

Un gioco calcola facilmente la **luce diretta**: controlla se c'è qualcosa tra un punto e il sole. La **luce rimbalzata** è molto più difficile, perché arriva a ogni punto da tutte le direzioni, e ogni superficie da cui viene è a sua volta illuminata da qualcos'altro.

### Senza illuminazione globale

I giochi più vecchi aggiungevano ovunque alle ombre la stessa luce grigia, chiamata luce **ambientale**. Senza, tutto ciò che non è al sole sarebbe completamente nero. L'immagine allora sembra piatta: lo spazio sotto un tavolo è chiaro quanto il centro della stanza. Scegli «Disattivato» e chiudi il buco nel soffitto. Il sole è sparito, eppure le ombre sono chiare come prima.

### Luce precalcolata

Se gli edifici e il sole non si muovono, la luce rimbalzata si può calcolare una volta sola, durante la creazione del gioco. Il risultato si salva in una **lightmap**, un'immagine stesa sulle superfici come una texture. Calcolare un livello grande può richiedere ore, ma poi il gioco legge soltanto l'immagine pronta.

Il difetto è evidente: l'immagine non cambia. Scegli «Precalcolata», poi cambia il colore della parete o chiudi il buco. La luce rimbalzata prima resta nella scena, anche se la sua sorgente non c'è più.

### Sonde

Le **sonde di luce** sono punti sparsi nello spazio. Ognuna ricorda quanta luce le arriva e da quale lato. Una superficie tra loro prende la media delle più vicine.

Nella demo ogni sonda manda 32 raggi a ogni fotogramma, quindi segue ogni cambiamento. Le sonde distano quasi due metri, quindi si perdono le cose piccole: l'ombra morbida sotto i sassi e i sacchi di sabbia sparisce. A volte la luce «filtra» anche attraverso una parete sottile, perché la sonda più vicina è dall'altro lato.

I giochi usano spesso le sonde anche per illuminare i personaggi in un livello con luce precalcolata, perché una lightmap non si può calcolare in anticipo per qualcosa che si muove.

### Ray tracing

Qui la luce si cerca per **ogni pixel**. Un raggio parte dal punto che vedi in una direzione casuale, e quando colpisce qualcosa legge quanto è illuminato quel punto. Un solo raggio dà un'immagine molto granulosa, quindi il risultato viene mediato con i fotogrammi precedenti e i pixel vicini.

Per questo la luce ha bisogno di un attimo per assestarsi dopo che cambi qualcosa. Lo stesso piccolo ritardo esiste nei giochi veri.

### Numero di rimbalzi

La luce può rimbalzare più di una volta. Il primo rimbalzo cambia l'immagine più di tutti. Ognuno dei successivi aggiunge meno, perché ogni volta le superfici assorbono parte della luce. Passa da 1 a 4 e guarda il soffitto e gli angoli lontani.

Come molti giochi, la demo risparmia lavoro conservando la luminosità delle superfici tra un fotogramma e l'altro. Un raggio che colpisce una parete legge il valore salvato invece di continuare a rimbalzare.

## Come la chiamano i giochi

- **Lumen** è il sistema di Unreal Engine 5. Combina i raggi con la luce salvata sulle superfici e può usare anche l'hardware per il ray tracing.
- **RTXGI** è il sistema di NVIDIA, il cui metodo originale è una griglia di sonde aggiornate con i raggi.
- **SSGI** usa solo ciò che è sullo schermo. È veloce, ma la luce sparisce quando la sua sorgente esce dall'immagine, un po' come i riflessi SSR.
- **Ray Traced Global Illumination** è il nome più comune nei menu. _Metro Exodus_ l'aveva già nel 2019, e la sua _Enhanced Edition_ del 2021 funziona solo su schede che supportano il ray tracing. Per questo la nostra demo è ambientata in una metropolitana.

Molti giochi non hanno un'impostazione separata. La GI allora fa parte della qualità dell'illuminazione, delle ombre o del ray tracing.

## Costo in prestazioni

- **Luce precalcolata:** quasi gratis per la scheda video. Le lightmap occupano memoria e spazio su disco.
- **Sonde:** medio. Dipende dal numero di sonde e di raggi, non dalla risoluzione dello schermo.
- **Ray tracing:** alto, e cresce con la risoluzione. Spesso è tra le impostazioni più costose di un gioco.

La nostra stazione è piccola, quindi qui potresti non notare differenze di velocità. In un gioco a mondo aperto sono grandi.

## Quando usarla

- **Nei giochi per giocatore singolo** la GI vale più della maggior parte delle altre impostazioni, perché cambia tutta l'immagine e non solo piccoli dettagli.
- **Se ti mancano fotogrammi,** abbassa prima la GI di un livello. La differenza tra il livello più alto e quello medio è spesso piccola, e il guadagno è grande.
- **Con il ray tracing,** attiva anche l'upscaling, perché una risoluzione più bassa significa anche meno raggi.
- **Nei giochi competitivi** scegli il livello più basso. Controlla solo se rende le ombre più chiare o più scure, perché può cambiare quanto bene vedi gli avversari.
- **Se la luce è in ritardo o sfarfalla** dopo cambi improvvisi, dipende dalla media tra i fotogrammi e non è un guasto. Un livello più alto di solito lo riduce.
