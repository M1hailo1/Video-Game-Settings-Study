## Cos'è

Nell'aria pulita vedi la luce solo quando colpisce qualcosa. Quando nell'aria ci sono nebbia, fumo o polvere, una parte della luce rimbalza per strada sulle particelle minuscole e arriva al tuo occhio. Allora vedi il **fascio** stesso: i fari nella nebbia, o il sole dalla finestra di una stanza polverosa.

L'**illuminazione volumetrica** calcola quella luce nell'aria. Il nome viene dal fatto che non si illuminano solo le superfici, ma anche il volume tra di esse.

## Come funziona

### Nebbia semplice

Il modo più vecchio guarda solo la distanza: più qualcosa è lontano, più prende il colore della nebbia. È quasi gratis e ottimo per nascondere la lontananza. Ma una nebbia così non sa dove sono le luci, quindi non ha fasci. Confronta «Nebbia semplice» con «Alto» e guarda la lampada.

### Passo dopo passo

Per la nebbia volumetrica il gioco manda un raggio attraverso ogni pixel e lo percorre dalla telecamera alla prima superficie. Si chiama **ray marching**. In ogni punto lungo la strada chiede:

1. Quanto è densa la nebbia qui?
2. Quali luci arrivano a questo punto, e quali sono bloccate?
3. Quanta di quella luce va verso la telecamera?

La somma di tutti i punti è la luce catturata dalla nebbia. Allo stesso tempo la nebbia **nasconde** ciò che ha dietro, quindi le cose lontane svaniscono.

### Ombre nell'aria

È la seconda domanda a far sembrare veri i fasci. La risposta si legge dalla **mappa delle ombre**, la stessa che crea le ombre a terra. Per questo i pali e la creatura notturna lasciano strisce scure nella nebbia illuminata. La luce della luna nella demo sembra un fascio solo perché passa tra le case e attraverso l'impalcatura.

### Diffusione in avanti

Le goccioline di nebbia non disperdono la luce allo stesso modo in tutte le direzioni. La maggior parte prosegue quasi nello stesso verso. Per questo i fari nella nebbia ti abbagliano quando puntano verso di te, mentre il fascio della tua lampada è molto più debole. Aumenta «Diffusione in avanti», poi gira la telecamera verso i fari e dalla parte opposta.

### Strisce, rumore e sfocatura

Con pochi passi tutti i pixel controllano le stesse distanze, e nella nebbia si vedono delle **strisce**. Scegli 8 passi e «Niente» per nascondere le strisce.

Il trucco è far partire ogni pixel da un punto leggermente diverso. Le strisce diventano allora **rumore**, e il rumore si toglie facilmente facendo la media dei pixel vicini. Si mediano solo quelli a una distanza simile, così la nebbia non sconfina oltre i bordi. Molti giochi usano anche i fotogrammi precedenti, e per questo a volte la nebbia lascia una scia dietro una luce veloce.

### Risoluzione più bassa

La nebbia non ha dettagli netti, quindi di solito si calcola a metà o a un quarto della risoluzione e poi si ingrandisce. Metà larghezza e metà altezza significano un quarto dei pixel, e un quarto del lavoro. Il prezzo si vede sugli oggetti sottili davanti a un fascio.

## Come la chiamano i giochi

- **Volumetric Lighting**, **Volumetric Fog** o semplicemente **Volumetrics** sono i nomi più comuni.
- **God Rays** e **Light Shafts** sono di solito fasci di luce solare. Nei giochi più vecchi spesso sono solo un effetto sull'immagine: i pixel luminosi vengono stirati dal sole verso i bordi. Appena il sole esce dall'immagine, i fasci spariscono.
- **Froxel fog** è il modo in cui lo fanno molti motori moderni. Lo spazio davanti alla telecamera si divide in una griglia 3D, la luce si calcola una volta per ogni cella, e i pixel poi leggono soltanto la griglia.

## Costo in prestazioni

Da medio ad alto sulla scheda video. Dipende da:

- **il numero di passi:** il doppio dei passi è il doppio del lavoro
- **la risoluzione della nebbia,** ed è per questo la differenza principale tra i livelli di qualità
- **il numero di luci con ombre:** ognuna si controlla in ogni punto

Nella demo «Basso» controlla sedici volte meno punti di «Alto». Il numero di punti per fotogramma è in fondo al pannello.

## Quando usarla

- **Nei giochi horror e in quelli ricchi di atmosfera** lasciala attiva. Lì nebbia e luce fanno parte della storia.
- **Se ti mancano fotogrammi,** mettila bassa o media prima di disattivarla. I fasci restano, e risparmi la maggior parte del costo.
- **Nei giochi competitivi** scegli il livello più basso: fasci e fumo possono nascondere un avversario. Per questo alcuni giochi non permettono di togliere del tutto la nebbia, così nessuno ne trae vantaggio.
- **Se nella nebbia vedi grana o sfarfallio,** dipende da troppo pochi passi. Un livello più alto lo riduce.
