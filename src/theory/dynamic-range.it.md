## Cos'è

La **gamma dinamica** è la differenza tra i suoni più deboli e quelli più forti di un mix. L'intensità si misura in **decibel** (dB), una scala in cui ogni 10 dB in più suonano forti circa il doppio. In un film o in un gioco mixato per il cinema, un'esplosione può superare un sussurro di 30 dB o più, quindi suona circa otto volte più forte. È questo contrasto che fa sembrare enormi le esplosioni.

Funziona solo nella stanza giusta. Con buoni altoparlanti in una stanza silenziosa si sentono bene entrambi gli estremi. Con gli altoparlanti della TV, con un portatile o a tarda notte, quando devi tenere basso il volume, nasce il classico problema: alzi il volume per capire i dialoghi, e l'esplosione successiva è troppo forte. Allora lo abbassi e perdi la battuta dopo.

L'impostazione **Gamma dinamica** sceglie quanto di quel contrasto conserva il gioco. Spesso è un elenco di preset, come **Ampia / Media / Ridotta**, **Home cinema / TV / Cuffie** o un interruttore **Modalità notte**. Anche i televisori, i sintoamplificatori e Windows (**Equalizzazione del volume**) hanno impostazioni simili.

## Come funziona

Un gioco non conserva più mix. Riproduce tutti i suoni in un unico mix e alla fine lo fa passare per un **compressore**, che abbassa il volume in automatico quando il suono diventa forte.

1. **Soglia.** Sotto questo livello il compressore non fa nulla. I suoni deboli passano intatti.
2. **Rapporto.** Sopra la soglia il suono cresce solo in parte. A 4:1, un suono che supera la soglia di 8 dB ne esce sopra di soli 2 dB. Un compressore con un rapporto molto alto, come 20:1, si chiama **limiter**: quasi nulla supera la soglia.
3. **Attacco e rilascio.** Quanto in fretta reagisce il compressore quando inizia un suono forte (pochi millisecondi), e quanto in fretta molla quando finisce (qualche centinaio di millisecondi). Se molla troppo lentamente, tutto ciò che segue un'esplosione resta troppo debole. Se molla troppo in fretta, si sente il volume «pompare».
4. **Guadagno di compensazione.** Ora che le parti più forti sono più basse, tutto il mix viene rialzato. È questo che rende più forti i sussurri. Le parti forti restano più o meno dov'erano, mentre quelle deboli si avvicinano.

Nella demo il grafico mostra in grigio il livello prima del compressore e a colori quello che senti. Con **Ampia** le due linee coincidono e la distanza tra esplosioni e sussurri è di circa 30 dB. **Media** alza i sussurri e riduce la distanza a circa 15 dB, e **Notte** comprime così tanto che ne restano solo circa 8. Guarda «Il compressore abbassa di» saltare a ogni esplosione.

La compressione ha un prezzo. Il suono diventa più piatto: le esplosioni perdono il loro impatto, e in un gioco è più difficile capire quanto è lontana una cosa, perché un suono lontano e uno vicino finiscono quasi allo stesso volume. Anche i rumori deboli, come il vento o il ronzio di fondo, diventano più forti.

## Costo in prestazioni

Nulla degno di nota. Un compressore fa pochi calcoli per ogni campione audio, e il gioco ne usa uno solo su tutto il mix. Anche un processore debole lo gestisce senza effetti misurabili sugli FPS. L'impostazione riguarda solo come vuoi che suoni il gioco.

## Quando usarla

- **Ampia** con buoni altoparlanti o cuffie, in una stanza silenziosa, a volume normale. È il mix che volevano i sound designer.
- **Media** (spesso «TV») con gli altoparlanti di una TV o di un portatile, o in una stanza con un po' di rumore di fondo.
- **Notte** quando giochi tardi, devi tenere basso il volume o sei in un posto rumoroso come un treno. È una buona scelta anche se fai fatica a capire i dialoghi.
- **Proteggi le orecchie.** Se con Ampia alzi il volume solo per sentire i dialoghi, le parti forti possono raggiungere livelli che col tempo danneggiano l'udito, soprattutto in cuffia. Usa piuttosto una gamma più ridotta.
- **Nei giochi competitivi** alcuni usano una gamma più ridotta, così i passi leggeri sono più forti, mentre altri preferiscono Ampia, perché si giudica meglio quanto è lontano un suono. Provale entrambe.
