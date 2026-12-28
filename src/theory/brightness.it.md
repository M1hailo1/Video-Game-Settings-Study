## Cos'è

Al primo avvio molti giochi mostrano una schermata nera con un logo e dicono: «Sposta il cursore finché il logo è appena visibile». Lo chiedono perché ogni schermo è diverso, e così la luce in ogni stanza. Una scena misteriosamente buia per l'artista in studio può essere solo un rettangolo nero sul tuo monitor.

Il cursore di solito si chiama **Luminosità** o **Gamma**, e i nomi vengono spesso confusi: quello che in un gioco si chiama luminosità è quasi sempre il gamma. La differenza conta, perché non fanno la stessa cosa all'immagine. Alcuni giochi offrono anche il **Contrasto**.

## Come funziona

Ogni pixel ha un tono tra 0 (nero) e 1 (bianco). Queste impostazioni cambiano quel numero subito prima che l'immagine vada al monitor. Il grafico della demo lo mostra: in basso c'è il tono disegnato dal gioco, a sinistra ciò che diventa. La linea tratteggiata significa «nessuna modifica».

### Gamma

Il gamma eleva il tono a una potenza. Il nero (0) e il bianco (1) restano dove sono, e si sposta tutto ciò che sta **in mezzo**. Con un gamma più alto la linea si piega verso l'alto e i toni scuri sono quelli che si schiariscono di più: vedi dentro le ombre, e il cielo non si brucia.

Il nome viene dai vecchi monitor a tubo catodico. Se ricevevano metà del segnale non davano metà della luce, ma solo circa un quinto, perché la luce seguiva il segnale elevato a circa **2,2**. Da allora le immagini si salvano tenendone conto. Si è rivelato anche utile, perché i nostri occhi distinguono i toni scuri molto meglio di quelli chiari, e così più dei 256 livelli vanno a quelli scuri.

Nella demo 1 significa «nessuna modifica» e un numero più alto è più luminoso. Alcuni giochi mostrano invece il valore del monitor, di solito 2,2, e lì un numero più alto può significare un'immagine **più scura**. La cosa migliore è fidarsi dei propri occhi.

### Luminosità

La vera luminosità aggiunge la stessa quantità a ogni tono, quindi tutta la linea sale o scende. Il nero non è più nero ma grigio, e i toni più chiari toccano il soffitto: tutto ciò che supererebbe 1 diventa lo stesso bianco, e le nuvole nel vano della porta spariscono. Si chiama **clipping**. Nella direzione opposta succede lo stesso ai toni scuri, che diventano nero pieno.

### Contrasto

Il contrasto allontana i toni dal centro: quelli scuri diventano più scuri e quelli chiari più chiari. Un po' rende l'immagine più viva, troppo taglia entrambe le estremità. Sotto il 100% tutto diventa grigio e piatto.

I numeri sotto le opzioni mostrano quanti pixel si sono persi a ogni estremità. Un dettaglio finito nel nero puro o nel bianco puro non può più essere recuperato da nulla, nemmeno dal monitor.

### Perché conta la stanza

Uno schermo non può mostrare nulla di più scuro della luce che ci rimbalza sopra. In una stanza buia il nero è davvero nero. Se il sole batte sullo schermo, il riflesso copre i toni più scuri, e con loro tutto ciò che è nascosto nelle ombre. Nella demo scegli «Al sole» e prova a trovare tutte e tre le guardie. Per questo una regolazione perfetta di notte è troppo scura di giorno.

### Come funziona la calibrazione

Il logo è disegnato in un tono appena sopra il nero. Se non lo vedi, lo schermo e la stanza inghiottono i toni scuri, quindi il gamma va alzato. Se lo vedi chiaramente, le ombre sono troppo chiare e il gioco perde la sua atmosfera. «Appena visibile» è il punto in cui non si perde nulla e il nero è ancora nero.

## Costo in prestazioni

Nessuno. È un calcolo minuscolo per ogni pixel, che il gioco fa comunque quando prepara l'immagine per lo schermo. Nessuna di queste impostazioni cambia gli FPS.

L'unico costo è la qualità, e solo se esageri. Uno schermo normale ha 256 livelli per colore, quindi le parti scure molto schiarite possono mostrare delle strisce (**banding**), perché pochi livelli sono stati stirati su un intervallo ampio.

## Quando usarla

- **Regola prima il monitor**, poi il gioco. Se è il monitor a essere regolato male, ogni gioco apparirà sbagliato.
- **Fai la calibrazione all'ora e con la luce in cui giochi di solito**, e ripetila se la stanza cambia.
- **Se è troppo scuro, alza il gamma**, non la luminosità. Vedrai dentro le ombre senza trasformare il nero in grigio.
- **Nei giochi competitivi** molti alzano il gamma più di quanto voleva l'artista, così nessuno può nascondersi al buio. È più brutto, ma aiuta.
- **Nei giochi horror** resisti alla tentazione. Il buio fa parte del gioco, e con un gamma alto una cantina spaventosa diventa un corridoio grigio.
- **Se hai attivato l'HDR**, spesso queste impostazioni non valgono, e il gioco ne ha altre apposta per l'HDR.
