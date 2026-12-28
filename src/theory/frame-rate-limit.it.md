## Cos'è

Senza un limite, la scheda video fa quanti più fotogrammi può. Appena ne finisce uno inizia il successivo, anche se il monitor non mostrerà mai la maggior parte di essi. La scheda allora lavora sempre a piena potenza, si scalda, e le ventole diventano rumorose.

Un **limite di FPS** (FPS cap) stabilisce il massimo di fotogrammi al secondo che il gioco può fare. Se un fotogramma è pronto in anticipo, la scheda riposa finché non è ora del prossimo.

Sembra strano chiedere meno fotogrammi, ma un limite spesso fa sembrare il gioco **migliore**. 60 FPS costanti possono sembrare più fluidi di un numero che salta di continuo tra 60 e 110.

## Come funziona

Il gioco divide un secondo per il limite e scopre quanto deve durare un fotogramma:

| Limite  | Tempo per fotogramma |
| ------- | -------------------- |
| 30 FPS  | 33,3 ms              |
| 60 FPS  | 16,7 ms              |
| 120 FPS | 8,3 ms               |
| 144 FPS | 6,9 ms               |
| 240 FPS | 4,2 ms               |

Se il limite è 60 e un fotogramma è pronto dopo 10 ms, il gioco aspetta i 6,7 ms che restano. Se al fotogramma servono 20 ms, non c'è nulla da aspettare. Un limite può solo rallentare il gioco, mai velocizzarlo, quindi uno più alto di quello che la tua scheda raggiunge non fa nulla.

**Frame pacing.** La fluidità non dipende solo da quanti fotogrammi ci sono, ma da quanto arrivano regolari. Il grafico della demo mostra quanto è durato ogni fotogramma. Senza limite la linea salta, perché ogni inquadratura è un po' più facile o più difficile da disegnare. Con un limite che la scheda regge sempre, la linea è piatta.

**1% low.** La media nasconde i rallentamenti brevi. Per questo i test mostrano anche gli FPS durante l'1% di fotogrammi più lenti. Più è vicino agli FPS medi, più il gioco è stabile. Un buon limite avvicina i due numeri.

**Dove si può impostare il limite:**

- **Nel gioco.** Di solito è la scelta migliore, perché il gioco può aspettare prima di leggere mouse e tastiera, quindi il ritardo resta basso.
- **Nel driver della scheda video** o in un programma separato. Funziona con quasi ogni gioco, ma spesso aggiunge un po' più di ritardo.

**Un limite non è il V-Sync.** Il V-Sync allinea i fotogrammi ai refresh del monitor. Un limite conta solo il tempo, quindi da solo non elimina il tearing.

**La demo** simula la scheda video. Consumo e temperatura sono numeri inventati ma realistici, non letti dal tuo computer, e il contatore degli FPS nell'angolo riguarda la pagina web, non il gioco sul monitor. Il tragitto dura 8 secondi: campi aperti, poi un bosco che richiede quasi il doppio del lavoro. Il tuo monitor vero non può mostrare più della sua frequenza di aggiornamento, quindi su uno a 60 Hz non vedrai differenze tra 60 e 144.

## Costo in prestazioni

Il limite in sé non costa nulla e libera la scheda da lavoro che non vedresti. Meno lavoro significa meno consumo, meno calore e ventole più silenziose. Su un portatile dura di più anche la batteria.

Un limite più basso ha però il suo prezzo. A 30 FPS ogni immagine resta sullo schermo 33 ms, quindi i movimenti rapidi sembrano a scatti e il gioco reagisce più tardi ai tuoi comandi.

Quando la scheda è **occupata al 100%**, il lavoro pronto può accumularsi davanti a lei, e il ritardo cresce. Un limite appena sotto ciò che la scheda raggiunge le lascia un po' di margine, quindi il gioco può reagire prima anche se gli FPS sono più bassi.

## Quando usarlo

- **Parti dal monitor.** Ha poco senso superare di molto la sua frequenza di aggiornamento, tranne nei giochi competitivi.
- **Monitor con G-Sync, FreeSync o VRR:** imposta il limite circa 3-5 FPS sotto la frequenza di aggiornamento, per esempio 140 su un monitor a 144 Hz. Così il gioco non supera la frequenza massima che il monitor può seguire.
- **FPS che saltano molto:** guarda gli FPS più bassi nelle parti pesanti e imposta il limite vicino a quel valore.
- **Senza VRR, scegli un numero che divida esattamente la frequenza di aggiornamento:** 30 o 60 a 60 Hz, 48 o 72 a 144 Hz. Altrimenti alcuni fotogrammi restano sullo schermo più a lungo di altri.
- **Portatile a batteria:** un limite di 30-60 FPS cambia molto calore e autonomia.
- **Sparatutto competitivi:** un limite alto o nessuno. Più fotogrammi significano meno ritardo, anche sopra la frequenza del monitor.
- **Menu:** se le ventole si fanno sentire nel menu principale, forse il gioco sta disegnando un'immagine semplice centinaia di volte al secondo. Un limite risolve.
