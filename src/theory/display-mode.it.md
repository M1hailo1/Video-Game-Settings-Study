## Cos'è

Questa impostazione decide come il gioco divide lo schermo con tutto il resto del computer. Quasi ogni gioco per PC offre le stesse tre opzioni:

- **Finestra.** Il gioco è una normale finestra con la barra del titolo. Puoi spostarla, e intorno resta visibile il desktop.
- **Senza bordi** (anche **Finestra senza bordi** o **Schermo intero in finestra**). È sempre una finestra, ma senza cornice e grande esattamente quanto lo schermo. Sembra a schermo intero.
- **Schermo intero** (anche **Schermo intero esclusivo**). Il gioco prende il controllo di tutto il monitor, e Windows si fa da parte.

In uno screenshot le ultime due sono identiche. La differenza la noti solo quando premi **Alt + Tab**, quando arriva un messaggio o quando giochi a qualcosa in cui conta ogni millisecondo. Le console non hanno questa impostazione, perché lì il gioco ha sempre tutto lo schermo.

## Come funziona

### Chi manda l'immagine al monitor

Di solito Windows non lascia che i programmi disegnino direttamente sullo schermo. Ogni finestra disegna la propria immagine, e una parte di Windows chiamata **compositore** (Desktop Window Manager, DWM) le unisce tutte in una sola, con la barra delle applicazioni, le ombre e le notifiche, e la manda al monitor.

- **Finestra:** il gioco passa dal compositore come ogni altra finestra. Il fotogramma pronto aspetta la prossima volta che Windows compone l'immagine, e questo può aggiungere fino a circa un refresh di ritardo. Su un monitor a 60 Hz sono fino a 16,7 ms, a 144 Hz fino a 7 ms.
- **Schermo intero esclusivo:** il compositore viene saltato. Il fotogramma del gioco va dritto al monitor, quindi questa è la via più breve.
- **Senza bordi:** un tempo passava anch'essa dal compositore. Da Windows 10, quando sopra il gioco non c'è nulla, Windows può lasciar passare direttamente i suoi fotogrammi (si chiama **independent flip**). Appena qualcosa copre il gioco, come un messaggio o un'altra finestra, si torna alla via normale.

### Perché Alt + Tab è lento a schermo intero

In modalità esclusiva il gioco può cambiare anche la **risoluzione** e la frequenza di aggiornamento del monitor. Quando esci dal gioco, tutto deve tornare ai valori del desktop, e il monitor ha bisogno di un attimo per adattarsi. È lo schermo nero che vedi nella demo. Molti giochi inoltre vanno in pausa, e quelli più vecchi in quel momento potevano perfino bloccarsi.

Con le altre due modalità non c'è nessun passaggio di consegne. Un'altra finestra viene semplicemente in primo piano, e il gioco continua a girare dietro.

### Cosa succede con la risoluzione

- **Finestra:** la risoluzione è uguale alla dimensione della finestra. Una risoluzione più bassa significa una finestra più piccola, non un'immagine più sfocata.
- **Schermo intero:** il monitor o la scheda video allarga la risoluzione più bassa su tutto lo schermo.
- **Senza bordi:** la finestra è sempre grande quanto lo schermo. Alcuni giochi disegnano a una risoluzione più bassa e allargano da soli l'immagine, altri bloccano la risoluzione a quella del desktop e offrono invece la scala di rendering o l'upscaling.

### Oggi il confine è sfumato

I giochi che usano **DirectX 12** non hanno più la vecchia modalità esclusiva: il loro «Schermo intero» è in realtà una finestra senza bordi con la via diretta. Windows fa qualcosa di simile anche con molti giochi più vecchi, con le **ottimizzazioni a schermo intero**. Per questo «Schermo intero» in un gioco nuovo spesso passa subito ad altro con Alt + Tab, senza schermo nero.

Il pulsante in fondo al pannello che mostra questa demo su tutto lo schermo funziona allo stesso modo. I browser non possono prendere il controllo del monitor, quindi aprono una finestra senza bordi.

## Costo in prestazioni

Gli FPS sono quasi uguali in tutte e tre le modalità. Senza bordi e in finestra si usano un po' più di memoria video e di energia, perché il desktop viene comunque disegnato, ma su un computer normale la differenza è intorno all'uno per cento o meno.

La vera differenza è l'**input lag**, ed è massima in finestra: fino a circa un refresh. Windows 11 ha un'opzione chiamata **Ottimizzazioni per i giochi in finestra** che dà la via diretta anche a quelli in finestra, e allora la differenza quasi sparisce.

C'è un'altra cosa da tenere d'occhio: se hai due monitor con frequenze di aggiornamento diverse, un video sul secondo a volte può far andare a scatti il gioco quando non è a schermo intero. Era comune nelle vecchie versioni di Windows e oggi è raro.

## Quando usarla

- **Senza bordi** è la scelta migliore per quasi tutti: sembra a schermo intero, Alt + Tab è immediato, e sulle versioni recenti di Windows è veloce più o meno uguale.
- **Schermo intero** per i giochi competitivi, per quelli più vecchi (DirectX 9 e 11) e quando vuoi abbassare la risoluzione e tenere l'immagine su tutto lo schermo.
- **Finestra** quando vuoi vedere nello stesso momento qualcos'altro, come una guida o una chat, o quando un gioco ha problemi ad avviarsi a schermo intero.
- **Se il gioco va a scatti o risponde in ritardo** senza bordi, prova prima lo schermo intero. Non costa nulla, e puoi tornare subito indietro.
- **Se G-Sync o FreeSync non funziona**, controlla che sia attivo anche per i giochi in finestra, oppure usa lo schermo intero.
- **Alt + Invio** in molti giochi passa da finestra a schermo intero e viceversa, anche quando non riesci ad arrivare al menu.
