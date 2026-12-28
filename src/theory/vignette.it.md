## Cos'è

La **vignettatura** è un'immagine che si scurisce verso gli angoli. Le vecchie foto ce l'hanno perché al bordo dell'immagine arriva meno luce che al centro: la luce entra inclinata, e parti dell'obiettivo le stanno in mezzo. Come le frange di colore, è un difetto che i buoni obiettivi moderni quasi eliminano.

È sopravvissuta perché è utile. L'occhio va alla parte più luminosa di un'immagine, quindi gli angoli più scuri spingono in silenzio l'attenzione verso il centro. Fotografi e cineasti la aggiungono apposta, e i giochi l'hanno presa da loro. È anche un segnale comodo: molti giochi scuriscono i bordi quando ti accovacci nell'ombra, o li fanno diventare rossi quando sei quasi morto.

Nel menu si chiama **Vignettatura**, di solito solo con Attivato e Disattivato, a volte con un cursore. In alcuni giochi è nascosta in **Post-elaborazione** o **Effetti lente**, oppure non c'è proprio un'impostazione.

## Come funziona

È un **effetto di post-elaborazione**, e probabilmente il più semplice di tutto questo elenco:

1. Per ogni pixel il gioco calcola la distanza dal centro dello schermo, in modo che sia 0 al centro e 1 negli angoli.
2. Trasforma la distanza in una quantità di scurimento. Fino a una certa distanza è zero, e da lì sale gradualmente fino all'**intensità** piena nell'angolo.
3. Moltiplica il colore del pixel per ciò che resta. Con un'intensità del 75%, nell'angolo rimane solo un quarto della luce.

Nulla viene sfocato o spostato: ogni pixel resta al suo posto e si scurisce soltanto. È questa la differenza dall'aberrazione cromatica, che cresce anch'essa verso gli angoli ma ti costa nitidezza.

Cosa puoi cambiare nella demo:

- **Bordo.** Una vignettatura morbida inizia vicino al centro e la noti appena, la senti soltanto. Una netta inizia vicino al bordo e sembra di guardare in un tubo o in un binocolo.
- **Forma.** L'ovale segue la forma dello schermo e scurisce i quattro lati allo stesso modo. Il cerchio è ciò che dà un obiettivo vero: su uno schermo largo i lati sinistro e destro sono molto più lontani dal centro rispetto a quelli in alto e in basso, quindi si scuriscono di più. Su un monitor ultrawide la differenza è ancora maggiore.
- **Colore.** Il nero toglie luce. Con il rosso i pixel non vanno verso il nero ma verso il rosso, ed è il noto avviso di poca salute.

Le versioni fatte bene lavorano **prima del tone mapping**, sulle quantità reali di luce. Così una lampada molto intensa vicino al bordo resta luminosa, proprio come in una fotocamera. Se si fa alla fine, sui colori già pronti, la lampada diventa una macchia grigia e spenta.

## Costo in prestazioni

Nulla che si possa misurare. Sono pochi calcoli per pixel, senza immagini e senza letture in più. I motori la fanno quasi sempre nello stesso passaggio del tone mapping e della correzione del colore.

Il costo è la **visibilità**. Negli angoli c'è meno luce, e in un gioco buio ciò che ci sta può sparire. Nella demo si vede facilmente: il manifesto a sinistra e la saracinesca chiusa a destra si vedono molto peggio con una vignettatura forte. Le sfumature scure possono anche mostrare strisce (**banding**), perché uno schermo ha pochi livelli per i colori molto scuri.

## Quando usarla

- **Nei giochi lenti e narrativi** lasciala attiva se ti piace. Una vignettatura leggera dà profondità all'immagine e presto non la noterai più.
- **Nei giochi competitivi** disattivala. I nemici arrivano dai lati, e lì vuoi quanta più luce possibile.
- **Se il gioco è troppo buio**, disattiva la vignettatura prima di alzare la luminosità. Più luminosità rende pallida tutta l'immagine, e forse il problema è solo negli angoli.
- **Su un monitor ultrawide** controlla i lati dello schermo. Se sono troppo scuri, il gioco usa un cerchio che non va bene per un'immagine così larga.
- **Non aspettarti più fotogrammi** disattivandola.
- **I bordi rossi quando hai poca salute** sono spesso una cosa a parte, che questa impostazione non disattiva, perché ti dicono qualcosa di importante.
