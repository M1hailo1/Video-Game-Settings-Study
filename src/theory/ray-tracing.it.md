## Cos'è

Nel mondo reale la luce esce da una lampada, rimbalza per la stanza e alla fine arriva al tuo occhio. Il **ray tracing** fa la stessa cosa in un gioco, solo al contrario: segue i raggi dalla telecamera dentro la scena, controlla cosa colpiscono e calcola quanta luce arriva lì.

Seguire solo i raggi che finiscono nel tuo occhio risparmia un lavoro enorme, perché la maggior parte della luce di una stanza non ti raggiunge mai.

Di solito i giochi non tracciano tutto. Disegnano l'immagine nel modo classico e usano i raggi solo dove il modo classico fatica:

- **Ombre** nette vicino a un oggetto e più morbide lontano.
- **Riflessi** che mostrano i dintorni reali, comprese le cose fuori dall'immagine.
- **Luce rimbalzata** (illuminazione globale), per cui una parete rossa colora il pavimento accanto.

Quando i raggi fanno tutta l'illuminazione, si parla di **path tracing**.

## Come funziona

Senza ray tracing i giochi usano la **rasterizzazione**: ogni oggetto è fatto di triangoli, e la scheda video calcola in fretta quali pixel copre ogni triangolo. È velocissima, ma mentre disegna un triangolo non sa nulla del resto della scena. Ombre, riflessi e luce rimbalzata dipendono proprio dal resto della scena, quindi vanno simulati con dei trucchi:

| Effetto         | Trucco classico                                     | Cosa lo tradisce                                              |
| --------------- | --------------------------------------------------- | ------------------------------------------------------------- |
| Ombre           | Una mappa delle ombre: la scena vista dalla lampada | I bordi sono ugualmente netti ovunque                         |
| Riflessi        | Un'immagine della stanza scattata in anticipo       | Mancano le cose in movimento e tutto è fuori posto            |
| Luce rimbalzata | La stessa luce debole aggiunta ovunque              | Gli angoli e le parti inferiori degli oggetti sembrano piatti |

Nella demo disattiva il ray tracing e guarda lo specchio sulla parete. Mostra un pezzo di quell'immagine scattata in anticipo, non ciò che ha davvero davanti. La palla gialla non ci compare mai.

Con il ray tracing ognuna di queste cose riceve i propri raggi:

- **Raggio d'ombra:** dalla superficie a un punto casuale della lampada. Se in mezzo c'è qualcosa, quel punto non dà luce. Una lampada grande può essere coperta in parte, ed è da lì che vengono i bordi morbidi. Cambia la dimensione della lampada nella demo per vederlo.
- **Raggio di riflesso:** rimbalza su una superficie lucida e mostra ciò che colpisce. Su una superficie ruvida i raggi si disperdono un po', quindi il riflesso è sfocato. Confronta la sfera d'argento e quella d'oro.
- **Raggio di rimbalzo:** lascia una superficie opaca in una direzione casuale e raccoglie luce da dove arriva. Nella demo rimbalza fino a tre volte.

**Rumore.** Una superficie vera riceve luce da infinite direzioni, ma un gioco può permettersi solo pochi raggi per pixel. Ogni pixel riceve una risposta casuale un po' diversa, quindi l'immagine è granulosa. Raddoppiare i raggi non dimezza la grana: per metà del rumore serve il **quadruplo** dei raggi.

**La riduzione del rumore** (denoiser) lo risolve con molto meno. Fonde ogni fotogramma con i precedenti e poi fa la media dei pixel vicini che appartengono alla stessa superficie. Disattivala nella demo per vedere cosa danno davvero i raggi. Ha però un prezzo: le serve un attimo per stare al passo. Le ombre delle cose in movimento possono restare indietro, e i dettagli fini nei riflessi si ammorbidiscono. DLSS Ray Reconstruction è un denoiser di questo tipo che usa una rete neurale.

**Hardware dedicato.** La scena di un gioco ha milioni di triangoli, e controllare un raggio con ognuno richiederebbe un'eternità. I triangoli si raccolgono quindi in scatole dentro scatole più grandi (un **BVH**). Se un raggio manca la scatola grande, si può saltare tutto ciò che contiene. Le schede video con supporto al ray tracing hanno unità speciali proprio per questo. La demo non le usa, perché i browser non vi danno accesso. Se la cava perché la stanza è fatta di appena 14 forme semplici.

**La demo** usa tre livelli, e ognuno aggiunge qualcosa al precedente:

| Livello      | Usa i raggi per            | Raggi per pixel (media) |
| ------------ | -------------------------- | ----------------------- |
| Basso        | Ombre                      | Circa 1,4               |
| Alto         | Ombre e riflessi           | Circa 1,7               |
| Path tracing | Ombre, riflessi e rimbalzi | Circa 5                 |

Con 8 campioni per pixel il path tracing ne richiede più di 30. Nei giochi i nomi dei livelli significano cose diverse, quindi «Alto» in un gioco può includere qualcosa che un altro riserva a «Ultra».

## Costo in prestazioni

Molto alto. Di solito è l'opzione più costosa del menu.

- **Solo riflessi o solo ombre:** spesso dal 20 al 40% di FPS in meno.
- **Più effetti insieme:** gli FPS possono dimezzarsi.
- **Path tracing:** spesso solo un quarto degli FPS di partenza o meno, quindi si usa praticamente sempre con upscaling e generazione di fotogrammi.

Sono cifre indicative, perché le differenze tra giochi e schede sono enormi. Il costo cresce con il numero di pixel, quindi il ray tracing è molto più leggero in 1080p che in 4K. Usa anche memoria video in più per le scatole intorno ai triangoli, spesso circa 1 GB o più, e dà più lavoro anche al processore.

La demo è una stanza piccola, quindi una scheda video potente non noterà nemmeno la differenza tra i livelli. Lì il contatore dei raggi nel pannello è una misura migliore degli FPS.

## Quando usarlo

- **I giochi lenti e belli per giocatore singolo** ci guadagnano di più: hai tempo di guardarti intorno, e gli FPS non sono decisivi.
- **Giochi competitivi:** lascialo disattivato. Più FPS e meno input lag aiutano più di riflessi migliori.
- **Attiva prima l'upscaling** (DLSS, FSR o XeSS). Con meno pixel da tracciare, il ray tracing diventa molto più accessibile.
- **Se non puoi permetterti tutto,** scegli in base alla scena. I riflessi risaltano nelle città bagnate e negli interni di vetro, la luce rimbalzata nelle stanze e nei boschi. Le ombre in ray tracing di solito sono le più difficili da notare.
- **Senza una scheda che lo supporta,** non insistere. Alcuni giochi in quel caso fanno lo stesso lavoro in normali shader, che è molto lento.
- **Confronta prima di decidere.** In alcuni giochi la differenza è evidente, in altri i trucchi classici sono così buoni che perdi metà degli FPS per qualcosa che giocando non noti.
