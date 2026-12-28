## Cos'è

Punta una fotocamera verso il sole e nella foto compaiono cose che in realtà non ci sono: raggi intorno al sole, un anello pallido e una fila di cerchi colorati attraverso l'immagine. È il **lens flare**, il riflesso dell'obiettivo. Un obiettivo è fatto di più pezzi di vetro, e su ogni superficie rimbalza un po' di luce. Nelle scene normali non te ne accorgi, ma con una luce molto intensa la parte rimbalzata diventa visibile.

I tuoi occhi non vedono quei cerchi quando guardi il sole. Eppure li abbiamo visti in così tanti film e foto che ci dicono «questa luce è davvero forte». I giochi li disegnano per lo stesso motivo del bloom: uno schermo non può accecarti, quindi imita ciò che fa una fotocamera quando è accecata.

Nel menu si chiama **Lens Flare** o **Riflesso lente**, di solito solo con Attivato e Disattivato. A volte fa parte di **Effetti lente** o **Post-elaborazione**.

## Come funziona

I cerchi, chiamati **ghost** (fantasmi), stanno sempre su una linea retta che va dalla luce, attraverso il centro dello schermo, fino all'altro lato. Per questo scivolano nella direzione opposta quando giri la telecamera. I giochi hanno due modi per disegnarli, e la demo li ha entrambi.

### Sprite

Questo è il modo più vecchio e ancora il più comune:

1. Un artista segna le luci che devono avere un riflesso, come il sole o i fari, e prepara piccole immagini: un bagliore, dei raggi, un anello, dei cerchi.
2. A ogni fotogramma il gioco calcola dove si trova la luce sullo schermo e allinea le immagini lungo la linea che passa per il centro.
3. Le immagini vengono **sommate** a quella di gioco, quindi la schiariscono soltanto e non coprono mai nulla.
4. Il gioco deve controllare se la luce si vede davvero. La demo confronta 24 punti sulla superficie della luce con la **profondità** della scena. Se un albero ne copre la metà, il riflesso è forte la metà. Senza questo controllo brillerebbe attraverso i muri, cosa che in alcuni giochi più vecchi succedeva davvero.

L'artista ha il pieno controllo sull'aspetto, ma una luce che nessuno ha segnato non ha riflesso.

### Dall'immagine

Il modo più nuovo non sa nulla delle luci, conosce solo l'immagine finita:

1. Tiene solo i pixel più luminosi del bianco (come fa il bloom), in una copia più piccola dell'immagine.
2. Disegna quella copia più volte, capovolta e ridimensionata intorno al centro dello schermo, ogni volta con un colore diverso. Ogni punto luminoso finisce da solo sulla linea giusta.
3. Sfoca il risultato e lo somma all'immagine.

Non c'è nulla da segnare, e ciò che è coperto non crea riflessi, perché non è nell'immagine. Ma ogni cosa luminosa riceve un riflesso, anche quando non lo vuoi, e una luce appena fuori dallo schermo non ne ha nessuno.

### Classico e da cinema

Lo stile **classico** copia un normale obiettivo fotografico. Quello **da cinema** copia gli obiettivi **anamorfici**, che comprimono un'immagine larga su una pellicola più stretta. Il loro riflesso è una lunga striscia orizzontale, di solito blu. Dall'immagine si ottiene sfocando le parti luminose solo a sinistra e a destra, in più passi che arrivano sempre più lontano.

## Costo in prestazioni

Molto piccolo. La demo disegna al massimo 33 piccole immagini per tre luci, oppure 5-6 passaggi in più, quattro o cinque dei quali a un quarto della larghezza e dell'altezza dello schermo. Su una normale scheda video la differenza si misura a fatica.

Può farsi notare solo in scene con decine di luci segnate, quando molte grandi immagini trasparenti si sovrappongono, o nei rari giochi che simulano il percorso della luce in un vero obiettivo.

## Quando usarlo

- **Nei giochi belli e lenti** lascialo attivo se ti piace l'aspetto da film. Guidare verso un tramonto sembra più caldo e più intenso.
- **Nei giochi competitivi** disattivalo. Un riflesso nasconde parte dell'immagine proprio quando guardi verso la luce, e quello è un punto da cui i nemici amano attaccare.
- **Disattivalo se ti dà fastidio** vedere con gli occhi di un personaggio e trovare comunque effetti da cinepresa. A molti sembra strano, dato che gli occhi non hanno un obiettivo simile.
- **Non disattivarlo per le prestazioni**, non guadagnerai praticamente nulla.
- **Se le luci intense sono ancora troppo forti** senza, controlla anche il bloom, che spesso è un'impostazione separata.
