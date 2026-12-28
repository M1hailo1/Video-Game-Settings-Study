## Cos'è

Le superfici lucide mostrano il mondo intorno: pozzanghere, vetro, pavimenti lucidati, auto. In un gioco questo non succede da solo. La scheda video disegna ogni oggetto separatamente, e mentre disegna una pozzanghera non sa cosa c'è sopra. Ogni riflesso che vedi è un calcolo a parte, oppure un trucco.

L'impostazione **Riflessi** sceglie quale trucco usare e quanto lavoro dedicargli.

## Come funziona

La luce rimbalza su uno specchio con lo stesso angolo con cui è arrivata. Il gioco sa dove sono la telecamera e la pozzanghera, quindi calcola facilmente da quale direzione viene il riflesso. La parte difficile è la domanda successiva: **cosa c'è in quella direzione?** I metodi si distinguono per dove cercano la risposta.

### Cubemap

Una **cubemap** è un'immagine dei dintorni in tutte e sei le direzioni, di solito scattata durante la creazione del gioco. La pozzanghera legge solo il colore dalla direzione giusta. Non costa quasi nulla.

Ha due difetti. Le cose che si muovono non ci sono, quindi nella demo manca l'eroe. E l'immagine è stata scattata da un solo punto, quindi da qualsiasi altro il riflesso è un po' fuori posto. Guarda il semaforo nella pozzanghera, poi passa al ray tracing.

### SSR

L'**SSR** (screen space reflections) usa l'immagine appena disegnata. Dalla pozzanghera avanza lungo il raggio riflesso a piccoli **passi** e confronta la propria posizione con la profondità dell'immagine. Quando il raggio finisce dietro qualcosa, probabilmente lo ha colpito, e l'SSR copia da lì il colore.

Tutto ciò che si muove è incluso, e combacia perfettamente. Ma l'SSR conosce solo ciò che è **sullo schermo**:

- **Fuori dall'immagine.** Guarda in basso nella pozzanghera e l'eroe esce dal bordo superiore dello schermo. È ancora appeso lì, ma l'SSR non ha da dove copiarlo.
- **Nascosto.** La telecamera non vede il retro del taxi né ciò che c'è dietro, quindi non lo vede neanche l'SSR.

Attiva «Mostra ciò che l'SSR non vede» e le parti mancanti si colorano. I giochi le riempiono con una cubemap e sfumano il passaggio. Per questo in molti giochi i riflessi svaniscono vicino al bordo dello schermo quando muovi la telecamera.

### Ray tracing

Qui il raggio non attraversa l'immagine ma **la scena stessa**. Il programma cerca il primo triangolo che colpisce e poi ne calcola la luce, ombra compresa. Non importa se quel punto è sullo schermo.

Per non controllare ogni triangolo, la scena è ordinata in scatole dentro scatole (un **BVH**). Se il raggio manca una scatola grande, salta tutto ciò che contiene. Le schede RTX e le RX dalla serie 6000 in poi hanno hardware dedicato. La demo fa lo stesso lavoro in un normale shader, quindi funziona anche su altre schede.

### Riflessi planari

I giochi più vecchi spesso disegnavano di nuovo tutta la scena, capovolta sotto il pavimento. Il risultato è perfetto, ma funziona per una sola superficie piana e quasi raddoppia il lavoro. Si usa ancora per gli specchi nei bagni.

### Ruvidità

L'acqua ferma è liscia, quindi ogni raggio rimbalza allo stesso modo e l'immagine è nitida. Sull'asfalto ruvido i raggi si disperdono, quindi il riflesso è sfocato. Più un oggetto è lontano dalla superficie, più si sfoca. Aumenta la ruvidità e confronta la testa dell'eroe con il filo sopra di lui.

## Puddlegate

Nel 2018, poco prima dell'uscita di _Marvel's Spider-Man_, i giocatori notarono che una scena aveva pozzanghere più piccole che nel trailer dell'anno prima. Accusarono lo studio di aver peggiorato la grafica, e la polemica fu chiamata «puddlegate». Insomniac rispose che era cambiata solo la dimensione delle pozzanghere, non la qualità. Un mese dopo l'uscita aggiunsero alla modalità foto degli **adesivi** a forma di pozzanghera, così chiunque poteva metterne quante ne voleva.

## Costo in prestazioni

- **Cubemap:** quasi gratis.
- **SSR:** medio. Dipende dalla risoluzione, dal numero di passi e da quanta parte dello schermo è lucida. Molti giochi lo calcolano a metà risoluzione.
- **Ray tracing:** alto. Usa anche più memoria video, perché le scatole vanno conservate e aggiornate per tutto ciò che si muove.

La nostra strada è piccola, quindi tutti i metodi possono andare veloci. In un gioco vero con milioni di triangoli la distanza è molto maggiore.

## Quando usarli

- **Per la maggior parte delle persone** l'SSR a livello medio o alto è il miglior equilibrio.
- **Nelle città bagnate e negli interni di vetro** i riflessi si notano, quindi lì il ray tracing ha senso se hai fotogrammi da spendere.
- **Nei boschi e nei deserti** non c'è quasi nulla di lucido. Abbassa l'impostazione e vedrai appena la differenza.
- **Nei giochi competitivi** mettili bassi. Un riflesso aiuta di rado, e costa fotogrammi.
- **Se i riflessi sfarfallano o spariscono mentre giri la telecamera,** è il normale difetto dell'SSR, non un guasto della tua scheda.
