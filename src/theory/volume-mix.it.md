## Cos'è

Tutto ciò che senti in un gioco rientra in pochi gruppi: **musica**, **effetti sonori** (passi, spari, porte, meteo, un martello sull'incudine) e **dialoghi** (le voci dei personaggi). Molti giochi ne aggiungono altri, come **ambiente**, **suoni dell'interfaccia** o **chat vocale**. Le impostazioni del **Mix dei volumi** danno a ogni gruppo il proprio cursore, più un cursore **Generale** che alza o abbassa tutto insieme.

I sound designer mixano il gioco in modo che tutto stia insieme, ma non possono sapere dove giocherai. Con gli altoparlanti della TV la musica può coprire le voci, in uno sparatutto forse vuoi sentire più i passi che la colonna sonora, e alcune persone preferiscono semplicemente una musica discreta. I cursori ti permettono di adattare l'equilibrio alla tua situazione. Alcuni giochi offrono anche dei preset, come **Equilibrato**, **Musica** o **Prima i dialoghi**.

## Come funziona

All'interno del gioco ogni suono viene mandato a un **bus**: un canale che raccoglie tutti i suoni di un tipo, come i fader di un mixer. Ogni cursore controlla il volume di un bus, e i bus si incontrano poi nel bus generale, il cui cursore controlla il risultato finale.

1. **Ogni suono ha il proprio livello.** Un sussurro e un'esplosione sono già bilanciati tra loro dentro il bus degli effetti.
2. **Il cursore del bus scala tutto il gruppo.** Portare Musica al 50% abbassa ogni brano della stessa quantità, senza toccare i dialoghi o gli effetti.
3. **Il cursore generale scala tutto.** Viene dopo gli altri, quindi cambia quanto è forte il gioco nel complesso senza cambiare l'equilibrio.

**I cursori seguono il volume percepito, non la forza del segnale.** Le orecchie sentono il volume su una scala logaritmica, misurata in **decibel** (dB). Se un cursore al 50% dimezzasse semplicemente il segnale, sarebbero solo 6 dB in meno, e gran parte della corsa del cursore non farebbe quasi nulla. Per questo i giochi collegano il cursore a una curva. Nella demo il 50% è circa 12 dB in meno, che suona più o meno la metà, e lo 0% è silenzio completo (−∞ dB). Il numero accanto a ogni cursore mostra il valore in dB.

Molti giochi usano anche il **ducking** su musica ed effetti: li abbassano un po' ogni volta che parla un personaggio e poi li riportano su. Così i dialoghi restano chiari senza che tu tocchi nulla.

Nella demo ogni canale ha un indicatore, e l'anello sopra la sua sorgente cresce con il livello. Prova il preset Musica: il liuto riempie la piazza e l'abitante del villaggio diventa difficile da capire. Passa a Dialoghi, e ogni parola torna chiara.

## Costo in prestazioni

Nessuno. Cambiare il volume di un bus è una moltiplicazione per campione audio, la cosa più economica che un computer possa fare con il suono. Il gioco mescola comunque tutti i bus, qualunque cosa dicano i cursori. Nemmeno spegnere del tutto un canale fa risparmiare qualcosa di percepibile, perché la maggior parte dei giochi continua a riprodurre i suoni in silenzio, così sono al punto giusto se li rialzi.

## Quando usarlo

- **Parti dai dialoghi al 100%**, con gli effetti intorno al 70-80% e la musica intorno al 50-60%. È vicino a come si mixano i film: le voci in primo piano, il mondo appena sotto e la musica alla base.
- **Abbassa la musica nei giochi competitivi**, o toglila. Passi e ricariche sono nel bus degli effetti, e ti dicono molto più della colonna sonora.
- **Alza i dialoghi o abbassa la musica** se attivi spesso i sottotitoli perché non capisci i personaggi.
- **Usa Generale per bilanciare il gioco con altre app**, come la chat vocale o la musica in sottofondo. Per il volume complessivo va altrettanto bene quello del sistema o delle cuffie.
- **Non mettere tutto al 100%** per rendere il gioco più forte. Molti giochi sono mixati per suonare bene con alcuni cursori più bassi, e alzare tutto può far distorcere i momenti più forti.
