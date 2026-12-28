## Cos'è

Il **campo visivo** (FOV) è l'angolo del mondo di gioco che entra nel tuo schermo. A 60° vedi una fetta stretta dritto davanti a te, come guardando da una finestra. A 110° vedi anche molto di ciò che hai accanto.

Lo schermo in sé non diventa più grande, quindi una visuale più ampia ha un prezzo: tutto deve rimpicciolirsi per fare spazio. Una visuale ampia mostra più mondo, ma ogni cosa al suo interno è più piccola.

È un'impostazione soprattutto dei giochi in prima persona, di solito un cursore tra circa 60 e 120 gradi. Molti giochi hanno un secondo cursore per il **campo visivo dell'arma** (viewmodel FOV). I giochi in terza persona offrono spesso invece la **distanza della telecamera**, che mostra anch'essa più dintorni, ma spostando indietro la telecamera.

## Come funziona

A ogni fotogramma il gioco proietta il mondo 3D su uno schermo piatto. Il campo visivo decide quanto è larga la piramide di spazio che ci viene compressa sopra. Tutto ciò che è dentro si disegna, tutto ciò che è fuori si salta. La mappa piccola della demo mostra quella piramide dall'alto: i punti pieni sono bersagli che puoi vedere, quelli vuoti sono vicini ma fuori dall'immagine.

Cambiare l'angolo fa quattro cose insieme:

- **Vedi di più ai lati.** In un corridoio, un bersaglio che a 60° è già uscito dallo schermo a 110° è ancora visibile.
- **Le cose davanti si rimpiccioliscono.** Rispetto a 90°, un bersaglio lontano è circa 1,7 volte più grande a 60° e poco più della metà a 120°. È proprio così che funziona lo zoom: un mirino da cecchino è semplicemente un campo visivo molto stretto.
- **La velocità si sente in modo diverso.** Nella demo la velocità di corsa non cambia mai, ma con un angolo ampio le pareti sfrecciano ai bordi dello schermo e sembra molto più alta. I giochi di corse lo usano di proposito e allargano un po' la visuale quando acceleri. Molti sparatutto fanno lo stesso quando scatti.
- **I bordi si allungano.** Uno schermo piatto non può mostrare un angolo ampio senza deformarlo. Una palla al centro sembra tonda, ma al bordo diventa un uovo: circa 1,15 volte più larga che alta a 60°, 1,4 volte a 90° e 2 volte a 120°. Nella demo resta fermo e gira finché una lampada rotonda è al bordo.

La deformazione non è un errore. L'immagine sembrerebbe giusta se il tuo occhio fosse così vicino al monitor che lo schermo coprisse lo stesso angolo del campo visivo del gioco. Nessuno sta così vicino, quindi i bordi sembrano allungati.

**Orizzontale o verticale?** Lo stesso numero può significare cose diverse. Alcuni giochi misurano l'angolo sulla larghezza dello schermo, altri dall'alto in basso, e alcuni più vecchi usano la larghezza di un vecchio schermo 4:3. Su un normale schermo 16:9:

| Orizzontale (16:9) | Verticale | Orizzontale (4:3) |
| ------------------ | --------- | ----------------- |
| 60°                | 36°       | 47°               |
| 70°                | 43°       | 55°               |
| 90°                | 59°       | 74°               |
| 106°               | 74°       | 90°               |
| 120°               | 89°       | 105°              |

Quindi «90» in un gioco può apparire come «106» in un altro. Se vuoi la stessa visuale ovunque, scopri prima quale angolo misura il gioco. Su un monitor **ultrawide** la maggior parte dei giochi mantiene l'angolo verticale e aggiunge immagine ai lati.

**Campo visivo dell'arma.** Se l'arma si disegna con lo stesso angolo ampio del mondo, diventa piccola e stranamente allungata. Per questo molti sparatutto la disegnano con un proprio campo visivo più stretto. Cambia solo l'aspetto dell'arma, non dove vanno i colpi.

**Nausea da movimento.** Una visuale stretta su uno schermo vicino al viso è una causa comune di nausea nei giochi in prima persona. Il gioco mostra una piccola fetta di mondo, ma la stende su gran parte della tua vista, quindi ogni rotazione sembra esagerata. Allargare la visuale spesso aiuta. Non è però uguale per tutti: ad alcune persone dà la nausea proprio il movimento rapido ai bordi di una visuale molto ampia.

## Costo in prestazioni

Da piccolo a medio, e dipende dal gioco. Il numero di pixel resta uguale, ma una visuale più ampia contiene più oggetti, quindi il processore e la scheda video hanno di più da preparare e disegnare. In un corridoio chiuso lo noterai appena. In un mondo aperto o in una grande partita multigiocatore, passare da 70° a 110° può costare una parte evidente degli FPS.

È anche uno dei motivi per cui i giochi per console hanno usato per anni una visuale stretta: con meno oggetti sullo schermo era più facile tenere stabili gli FPS. L'altro motivo è la distanza dalla TV.

## Quando usarlo

- **Su un monitor da scrivania:** parti da circa 90-100° in orizzontale. Sei seduto vicino e lo schermo riempie gran parte della vista, quindi un angolo più ampio sembra naturale.
- **Su una TV in fondo alla stanza:** di solito bastano 70-80°. Dal divano lo schermo sembra piccolo, e con un angolo ampio i nemici sarebbero minuscoli.
- **Negli sparatutto multigiocatore veloci:** 100-110° aiutano a notare i nemici ai lati. Oltre, quelli lontani diventano difficili da vedere e da colpire.
- **Se hai la nausea,** allarga prima la visuale, a passi di 5-10°. Aiuta anche disattivare la sfocatura di movimento e le scosse della visuale.
- **Se vuoi un aspetto da cinema** in un gioco narrativo lento, una visuale più stretta mantiene personaggi e volti grandi e senza deformazioni.
- **Datti tempo.** Ogni cambiamento sembra strano per la prima mezz'ora. Scegli un valore e tienilo per un po', perché anche la tua mira ci si abitua.
