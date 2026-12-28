## Cos'è

Quando guardi una luce molto intensa, come un lampione di notte o il sole riflesso su un'auto, non la vedi come un punto netto. Sembra brillare, con un alone morbido che si allarga nel buio intorno. Succede perché gli obiettivi delle fotocamere e i tuoi occhi non sono perfetti: disperdono una piccola parte della luce che li colpisce, e con una sorgente molto intensa quel poco basta per vedersi.

Uno schermo non può rendere una luce davvero accecante. Il suo bianco più luminoso è lo stesso per una lampada, un foglio di carta e una parete bianca. Il **bloom** imita quell'alone per dire ai tuoi occhi «questo è molto più luminoso di tutto il resto». È ciò che fa sembrare luminosi le insegne al neon, gli incantesimi, le esplosioni e i tramonti.

L'impostazione di solito si chiama **Bloom**, con un semplice Attivato/Disattivato o con livelli come Basso e Alto. Alcuni giochi hanno anche un cursore **Intensità del bloom**, o lo nascondono in una voce generale **Post-elaborazione**.

## Come funziona

Il bloom è un **effetto di post-elaborazione**: agisce sull'immagine finita, dopo che la scena 3D è già stata disegnata. Questo lo rende semplice e uguale per ogni oggetto della scena.

Per sapere cosa è «troppo luminoso», il gioco disegna prima la scena in **HDR** (ampia gamma dinamica). L'immagine viene salvata in una texture con più precisione, che può contenere valori sopra 1, il bianco più luminoso che uno schermo può mostrare. Una parete illuminata può valere 0,5, una lampadina 8 e il sole 50. Solo alla fine l'immagine viene compressa in ciò che lo schermo può mostrare (si chiama **tone mapping**), ma il bloom usa i valori reali di prima.

1. **Estrazione delle luci.** Ogni pixel con una luminosità sotto la **soglia** diventa nero. Restano solo le sorgenti di luce e i riflessi più intensi. La vista «Solo alone» della demo mostra ciò che resta dopo i passi successivi.
2. **Sfocatura.** Le parti luminose vengono sfocate. Un obiettivo vero disperde la luce molto lontano, quindi una sola sfocatura non basta. L'immagine viene rimpicciolita più volte, ogni copia la metà della precedente, e ogni copia viene sfocata. Sfocare una copia piccola costa poco e copre un'area ampia quando la si allarga di nuovo.
3. **Unione.** Le copie sfocate vengono sommate. Il **raggio** decide quanto pesano le copie grandi e molto sfocate rispetto a quelle piccole e raccolte, quindi stabilisce quanto lontano arriva l'alone.
4. **Somma all'immagine.** L'alone viene aggiunto sopra l'immagine originale, moltiplicato per l'**intensità**.

La **soglia** conta più di tutto. Da 1 in su brillano solo le cose davvero più luminose del bianco. Sotto 1 iniziano a brillare anche le normali superfici illuminate, e tutta l'immagine prende un aspetto velato e sognante, che alcuni giochi usano di proposito (e altri per sbaglio). L'opzione 0,3 della demo lo mostra.

## Costo in prestazioni

Il bloom costa poco rispetto alla maggior parte delle impostazioni grafiche. L'estrazione e la sfocatura sono semplici passaggi a tutto schermo, e poiché la sfocatura lavora su copie a metà risoluzione o ancora più piccole, quasi tutte hanno pochissimi pixel. Nella demo tutti i passi del bloom insieme sono 13 passaggi in più per fotogramma, ma solo il primo è grande anche solo la metà dello schermo.

Anche il costo in memoria video è piccolo: pochi megabyte per le copie sfocate (la demo mostra il numero esatto per la tua finestra). L'immagine HDR di cui ha bisogno i giochi moderni la usano comunque per l'illuminazione, quindi disattivare il bloom non fa risparmiare quella memoria.

Il bloom diventa più costoso solo a risoluzioni molto alte o nelle versioni più raffinate. Alcuni giochi simulano un vero obiettivo con molta più precisione (con un grande **convolution bloom** che usa la forma reale dell'apertura di una fotocamera), e questo può costare molto di più. In un gioco tipico, però, la differenza tra bloom attivato e disattivato è al massimo di qualche punto percentuale di FPS.

## Quando usarlo

- **Lascialo attivo** al livello con cui il gioco è stato pensato. Gli artisti illuminano le scene tenendo conto del bloom, e senza le luci intense possono sembrare piatte e spente.
- **Disattivalo o abbassalo** se l'alone ti dà fastidio o rende l'immagine slavata o sfocata. È soprattutto una questione di gusti, non di prestazioni.
- **Nei giochi competitivi** molti lo disattivano, perché un alone forte di spari, esplosioni o sole può nascondere i nemici che ci stanno davanti.
- **Non disattivarlo per guadagnare fotogrammi**: il guadagno è piccolo. Abbassa prima le ombre, la risoluzione o effetti come la nebbia volumetrica.
