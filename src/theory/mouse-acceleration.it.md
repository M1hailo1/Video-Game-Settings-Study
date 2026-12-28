## Cos'è

Senza accelerazione conta solo **quanto** muovi il mouse. Con l'accelerazione conta anche **quanto velocemente** lo muovi: un movimento rapido gira la visuale più di uno lento, anche se la mano ha percorso la stessa distanza.

L'idea è avere entrambe le cose insieme. Un movimento lento è preciso, e uno veloce ti fa voltare senza sollevare il mouse.

## Come funziona

### Una sensibilità che cambia di continuo

Il mouse comunica di continuo quanto si è mosso. Dalla distanza e dal tempo il gioco calcola la velocità della mano e in base a quella sceglie la sensibilità. Il grafico nell'angolo della demo mostra proprio questo: una mano lenta sta a sinistra, una veloce a destra, e l'altezza della linea dice quanto gira la visuale per ogni centimetro.

Senza accelerazione la linea è piatta. Con l'accelerazione sale, di solito fino a un certo limite.

### Perché ostacola la memoria muscolare

Quando ripeti abbastanza volte la stessa rotazione, la mano la ricorda come un movimento di una certa lunghezza. Con l'accelerazione la lunghezza non basta più, devi azzeccare anche il ritmo.

Nella demo la mano ha imparato un movimento di 10 cm che a ritmo medio gira esattamente di 60 gradi:

| Ritmo           | Senza accelerazione | Con accelerazione |
| --------------- | ------------------- | ----------------- |
| Lento (1 s)     | 60°                 | 44°               |
| Medio (0,41 s)  | 60°                 | 60°               |
| Veloce (0,15 s) | 60°                 | 106°              |

In un momento di tensione la mano si muove più in fretta che in allenamento, quindi la visuale vola oltre il bersaglio.

C'è un'altra conseguenza. Se vai a destra in fretta e torni piano nello stesso punto del tappetino, la visuale non torna dove era partita.

### Perché il test spegne la luce

Finché vedi il bersaglio, gli occhi correggono la mano e nascondono l'errore. Al buio resta solo ciò che ricorda la mano. Fai il test con e senza accelerazione, poi confronta le colonne «Lento» e «Veloce». Un po' di errore resta anche senza accelerazione, perché nemmeno le mani sono perfette.

## Windows ha la sua accelerazione

Le impostazioni del mouse di Windows hanno un'opzione chiamata **Aumenta precisione puntatore**. In realtà è accelerazione del mouse, e di solito è attiva fin dall'inizio. Sul desktop può essere utile.

Molti giochi la aggirano leggendo il mouse direttamente, e questo si chiama **Raw Input**. Se un gioco non ce l'ha, l'accelerazione di Windows vale anche nel gioco.

Anche la demo chiede al browser il movimento senza quell'aggiunta. Se il browser non lo supporta, l'accelerazione di Windows può influire sui risultati del tuo test.

## Come la chiamano i giochi

- **Mouse Acceleration** è il nome più comune.
- **Raw Input** o **Raw Mouse Input** toglie l'influenza di Windows. Non disattiva per forza l'accelerazione che aggiunge il gioco stesso.
- **Mouse Smoothing** è un'altra cosa: fa la media dei tuoi movimenti, quindi la visuale resta un po' indietro rispetto alla mano. Conviene disattivare anche questo.
- Sui controller un'opzione simile si chiama **Look Acceleration** o **Turn Acceleration**, ma lì la visuale accelera mentre tieni la levetta.

## Costo in prestazioni

Nessuno. È una moltiplicazione per ogni movimento del mouse.

## Quando usarla

- **Disattivala per gli sparatutto.** Si impara più facilmente quando lo stesso movimento dà sempre la stessa rotazione.
- **Attiva Raw Input** se il gioco ce l'ha.
- **Se giochi su un tappetino piccolo,** l'accelerazione può aiutarti a voltarti. Prova prima una sensibilità più alta.
- **Se la usi da anni e colpisci i bersagli,** non devi cambiare nulla. Alcuni giocatori eccellenti usano l'accelerazione, ma con una curva che hanno impostato da soli e non toccano più.
- **Dopo averla disattivata, datti qualche giorno.** All'inizio tutto sembrerà troppo lento o troppo veloce.
