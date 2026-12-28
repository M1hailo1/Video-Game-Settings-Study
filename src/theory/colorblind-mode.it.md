## Cos'è

I giochi amano parlare a colori: la tua squadra è verde, il nemico è rosso, un cerchio verde ti cura e uno rosso ti fa male. Per chi è **daltonico** alcuni di quei colori sembrano quasi uguali, e il messaggio si perde.

Una **modalità daltonici** cambia l'immagine in modo che i colori importanti tornino facili da distinguere. A seconda del gioco è un filtro su tutto lo schermo, una serie diversa di colori per squadre e oggetti, oppure forme e icone in più.

Non è un problema raro. Circa **1 uomo su 12 e 1 donna su 200** di origine nordeuropea hanno una qualche forma di daltonismo; nella maggior parte delle altre popolazioni la quota è più bassa. In una partita con dieci giocatori è probabile che almeno uno veda i colori in modo diverso. Pochissimi vedono solo in bianco e nero. La maggior parte vede molti colori, solo meno degli altri.

## Come funziona

L'occhio vede i colori con tre tipi di cellule chiamate **coni**. Ogni tipo è più sensibile a una parte diversa della luce, più o meno rosso, verde e blu, e il cervello confronta i loro segnali. Se manca un tipo, manca parte di quel confronto, e i colori che differiscono solo in quella parte sembrano uguali.

| Tipo         | Coni colpiti | Cosa si confonde                                        | Quanto è comune         |
| ------------ | ------------ | ------------------------------------------------------- | ----------------------- |
| Protanopia   | Rosso        | Rosso, verde e marrone; il rosso sembra anche più scuro | Circa l'1% degli uomini |
| Deuteranopia | Verde        | Rosso, verde e arancione; blu e viola                   | Circa l'1% degli uomini |
| Tritanopia   | Blu          | Blu e verde; giallo e rosa                              | Molto rara              |

I nomi che finiscono in **-anopia** indicano che i coni mancano. Quelli che finiscono in **-anomalia** indicano che funzionano, ma con una sensibilità spostata. Questa forma più lieve è molto più comune: la sola deuteranomalia riguarda circa il 5% degli uomini. Il cursore dell'intensità nella demo copre tutto ciò che sta in mezzo.

I giochi aiutano in tre modi, e nella demo puoi provarli tutti:

- **Filtro su tutta l'immagine.** Il gioco calcola quale parte di ogni colore il giocatore non può vedere e la sposta in colori che vede. Il rosso che andrebbe perso riceve per esempio un po' di blu. Uno sviluppatore può aggiungerlo in fretta a un gioco finito, ma cambia anche il cielo, l'erba e la pelle delle persone. E poiché i colori disponibili sono quelli, sistemare una coppia può rovinarne un'altra.
- **Colori nuovi per ciò che conta.** Il gioco cambia solo i colori che hanno un significato. Blu e arancione sono la scelta abituale, perché restano diversi in entrambi i tipi di daltonismo rosso-verde. I giochi migliori ti lasciano scegliere ogni colore.
- **Forme, icone e testo.** Una croce sopra un nemico, un più nella zona di cura, stelle per gli oggetti rari. Il significato non dipende più dal colore, quindi funziona per ogni tipo di vista, e anche su uno schermo scadente o in pieno sole.

Ecco quanto sembrano diversi un compagno e un nemico nella demo. Sotto 10 i due colori sono quasi uguali:

| Occhi        | Senza aiuto | Filtro | Colori nuovi |
| ------------ | ----------- | ------ | ------------ |
| Protanopia   | 20          | 20     | 32           |
| Deuteranopia | 6           | 13     | 40           |
| Tritanopia   | 34          | 27     | 38           |

Con la deuteranopia il filtro aiuta, ma i colori nuovi aiutano molto di più. Con la tritanopia il rosso e il verde non sono mai stati il problema, quindi lì il filtro li rende perfino un po' più simili. Il suo compito è un'altra coppia: il bottino verde e quello blu, che passa da 13 a 19.

**Conta anche la luminosità.** Due colori con luminosità diversa si distinguono anche quando la tinta sembra la stessa. Per questo i colori nuovi della demo combinano toni chiari e scuri. È anche una buona prova per qualsiasi grafica: se si capisce ancora in bianco e nero, funzionerà per tutti.

**La demo è un'approssimazione.** Usa un modello noto del daltonismo (Machado, Oliveira e Fernandes, 2009). Gli occhi veri cambiano da persona a persona, e anche gli schermi. Mostra com'è il problema, ma non è un esame medico.

## Costo in prestazioni

Nulla che si possa notare. Un filtro è un breve calcolo per pixel proprio alla fine del fotogramma. Colori nuovi e icone non costano nulla, perché il gioco disegna le stesse cose, solo con un altro colore o un'altra forma.

## Quando usarla

- **Se sei daltonico,** parti dalla modalità per il tuo tipo. Se non lo conosci, provale tutte in un punto in cui vedi entrambe le squadre e tieni quella in cui si distinguono di più.
- **Se il gioco ti lascia scegliere i colori,** usa quello invece di un filtro. Prendi un colore chiaro e uno scuro che distingui al volo.
- **Attiva forme, icone e contorni dei nemici** ogni volta che ci sono. Aiutano qualunque sia il tuo tipo.
- **Se il filtro ha un cursore di intensità,** parti basso. Troppo rende strana tutta l'immagine senza aiutare di più.
- **Se il gioco non ha questa modalità,** Windows ha i propri filtri colore in Impostazioni → Accessibilità → Filtri colore. Cambiano tutto ciò che è sullo schermo, ma alcuni giochi a schermo intero esclusivo possono ignorarli.
- **Anche con la vista normale,** un altro colore per i nemici può aiutare. Molti lo cambiano in giallo o viola solo perché risalta di più sulla mappa.
