## Cos'è

Anche a occhi chiusi capisci da dove arriva un suono: una porta a sinistra, dei passi dietro di te, un uccello sopra. Hai solo due orecchie, quindi il cervello lo ricava dalle piccole differenze tra ciò che sente ciascuna e da come la testa e le orecchie cambiano il suono mentre entra.

Il normale **stereo** può solo rendere un suono più forte in un orecchio che nell'altro. Basta per sinistra e destra, ma un suono davanti a te e lo stesso suono dietro finiscono identici, e uno sopra di te sta semplicemente al centro. L'**audio spaziale** copia ciò che testa e orecchie fanno a un suono, così in normali cuffie sembra arrivare da un punto reale intorno a te, anche da dietro, da sopra e da sotto.

L'impostazione ha molti nomi: **Audio spaziale**, **Audio 3D**, **HRTF**, **Binaurale** o **Modalità cuffie**. Anche Windows, le console e le cuffie hanno le loro versioni, come **Windows Sonic**, **Dolby Atmos for Headphones** e **DTS Headphone:X**.

## Come le orecchie trovano un suono

Il cervello usa tre indizi principali:

1. **Differenza di tempo.** Un suono a sinistra arriva all'orecchio sinistro un po' prima che al destro, al massimo di circa 0,7 millisecondi. Il cervello se ne accorge, soprattutto con i suoni bassi.
2. **Differenza di livello.** La testa blocca parte del suono, quindi l'orecchio più lontano lo sente più debole. Questa «ombra della testa» funziona soprattutto con i suoni alti, perché quelli bassi le girano intorno.
3. **Forma dell'orecchio.** Le pieghe dell'orecchio esterno riflettono il suono nel condotto in modo un po' diverso per ogni direzione, e questo indebolisce alcune frequenze alte e ne rafforza altre. I primi due indizi sono uguali per ogni punto di un cono intorno alla linea tra le orecchie (il **cono di confusione**), ed è questo a distinguere davanti da dietro e sopra da sotto.

Per questo conta anche il suono: i passi e i ticchettii hanno molte frequenze e si localizzano facilmente, mentre un ronzio basso e uniforme è difficile. Prova i diversi suoni nella demo.

## Come funziona

Tutti questi indizi insieme si chiamano **funzione di trasferimento relativa alla testa** (**HRTF**): una descrizione di come cambia un suono da una certa direzione mentre entra in ogni orecchio. Si misura in una stanza silenziosa con minuscoli microfoni nelle orecchie di una persona o di una **testa artificiale**, come quella della demo, mentre un altoparlante riproduce un suono di prova da centinaia di direzioni intorno.

Il gioco poi sa dove si trova ogni suono rispetto alla tua testa. Per ognuno prende i filtri misurati per quella direzione (o combina i più vicini) e ci fa passare il suono, un filtro per orecchio. Si chiama **convoluzione**. Il risultato è un segnale stereo che porta tutti e tre gli indizi, quindi il cervello sente il suono «là fuori» e non dentro la testa. A questo si aggiunge la distanza: più il suono è lontano, più è debole, e molti giochi aggiungono anche l'eco della stanza.

La demo usa l'HRTF integrato nel tuo browser. **Mono** invia lo stesso suono a entrambe le orecchie, **Panning stereo** cambia solo il livello in ciascuna (ciò che fanno i giochi senza audio spaziale), e **Spaziale (HRTF)** lo filtra nel modo descritto sopra. Guarda gli indicatori delle orecchie: sul percorso «Sopra la testa» il panning stereo si muove appena mentre il drone ti passa sopra.

L'audio spaziale ha due limiti che vale la pena conoscere:

- **Le orecchie sono diverse per tutti.** Un HRTF misurato sulle orecchie di qualcun altro funziona bene per la maggior parte delle persone, ma non per tutte. Alcune sentono dietro i suoni che stanno davanti, o tutto un po' troppo in alto. Alcuni giochi ti fanno scegliere tra più profili HRTF: provali e tieni quello che suona più naturale.
- **Servono le cuffie.** Con gli altoparlanti ogni orecchio li sente entrambi, e questo confonde i segnali sinistro e destro filtrati con cura. Per gli altoparlanti usa piuttosto l'impostazione altoparlanti o surround del gioco.

## Costo in prestazioni

Filtrare un suono per una direzione costa poco a un processore moderno, ma un gioco può avere decine o centinaia di suoni contemporanei, e ognuno ha bisogno dei propri filtri, aggiornati ogni volta che si muove il suono o la tua testa. Per questo i giochi di solito danno l'audio spaziale solo ai suoni più importanti, come passi, spari e voci, e mescolano i suoni di fondo nel modo normale.

In pratica il costo è di qualche punto percentuale di un core del processore e non ha effetti visibili sugli FPS. L'audio spaziale non è mai un'impostazione da spegnere per avere più prestazioni.

## Quando usarlo

- **Attivalo quando usi le cuffie**, soprattutto negli sparatutto competitivi, dove sentire se i passi sono sopra, sotto o dietro di te può decidere uno scontro.
- **Usane un solo tipo alla volta.** Se il gioco ha la propria opzione HRTF, disattiva Windows Sonic o Dolby Atmos for Headphones, e viceversa. Filtrare il suono due volte lo rende strano e più difficile da localizzare.
- **Disattivalo con gli altoparlanti** e scegli invece la configurazione altoparlanti del gioco.
- **Se i suoni sembrano arrivare dal posto sbagliato**, prova gli altri profili HRTF, se il gioco li ha. Se nessuno ti convince, un semplice stereo è comunque meglio di un mix spaziale che ti confonde.
