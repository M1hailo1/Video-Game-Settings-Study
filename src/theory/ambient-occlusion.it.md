## Cos'è

Guarda l'angolo di una stanza, o lo spazio sotto un armadio. Lì è un po' più buio, anche se nessuna lampada ci fa ombra. La luce arriva da ogni parte, rimbalzando su pareti, pavimento e soffitto, ma nei posti stretti ne entra meno.

L'**occlusione ambientale** (AO) aggiunge ai giochi questo scurimento: negli angoli, nelle fessure e dove un oggetto ne tocca un altro. Senza, i mobili sembrano fluttuare un po' sopra il pavimento.

Non è la stessa cosa delle **ombre**. Un'ombra ha una causa precisa, come il sole o una lampada, e una forma. L'occlusione ambientale è morbida, non ha direzione e c'è anche in una giornata nuvolosa.

## Come funziona

Calcolare come la luce rimbalza davvero in una stanza è molto lento. Per questo i giochi di solito prendono un solo numero per tutta quella luce e lo distribuiscono in modo uguale ovunque. Si chiama **luce ambientale**, ed è il motivo per cui gli angoli sembrano piatti. L'AO poi stima quanto è chiuso ogni punto e toglie parte di quella luce.

La maggior parte dei giochi lo fa in **screen space**: usa solo l'immagine già disegnata. Per ogni pixel la scheda video conosce la **profondità**, cioè la distanza dalla telecamera. Dalla profondità dei pixel vicini può capire se intorno a quel punto si alza qualcosa che blocca la luce.

### I metodi

- **SSAO** (screen space ambient occlusion) è diventato famoso con _Crysis_ nel 2007. Prende punti casuali intorno a ogni pixel e conta quanti sono dietro qualcosa. È semplice, ma lascia facilmente aloni scuri intorno agli oggetti, anche su una parete che sta molto più indietro.
- **HBAO** (horizon-based) avanza da ogni pixel in più direzioni e cerca l'**orizzonte**: quanto ripidamente si alzano i dintorni. Più alto è l'orizzonte, meno luce entra. L'**HBAO+** di NVIDIA è una versione più veloce e migliorata.
- **GTAO** (ground truth) trova l'orizzonte da entrambi i lati e poi calcola con esattezza quanta luce passa in mezzo. Si chiama così perché cerca di avvicinarsi al risultato corretto, calcolato lentamente con i raggi. Lo usano molti giochi recenti.

Esiste anche l'AO in **ray tracing** (RTAO), che manda raggi veri attraverso la scena. Vede anche gli oggetti fuori dall'immagine, ma costa molto di più.

### Rumore e sfocatura

Per un risultato perfetto ogni pixel avrebbe bisogno di centinaia di letture di profondità. I giochi ne usano tra 8 e 32, in una direzione un po' diversa per ogni pixel. Per questo l'immagine grezza è piena di grana. Poi viene **sfocata**, ma solo tra pixel della stessa superficie, così i bordi restano nitidi. Nella demo disattiva la sfocatura con «Solo occlusione» attivo e vedrai cosa c'è sotto.

### Raggio e intensità

Il **raggio** decide fin dove contano gli ostacoli. Uno piccolo scurisce solo le fessure sottili, uno grande scurisce mezza stanza. Se anche l'**intensità** è troppo alta, tutto sembra sporco, come ripassato con il carboncino. I giochi più vecchi spesso esageravano.

### Cosa non può vedere

Un metodo in screen space conosce solo ciò che è nell'immagine. Quando un oggetto esce dal bordo dello schermo, con lui sparisce anche il suo scurimento. Lo stesso vale per ciò che è nascosto dietro qualcos'altro. Sposta la telecamera in modo che una scatola sia per metà fuori dall'immagine e guarda il pavimento accanto.

Nei giochi fatti meglio, e nella nostra demo, l'AO riduce solo la luce ambientale. Guarda la macchia di sole sul pavimento: resta altrettanto luminosa. Alcuni giochi scuriscono semplicemente tutta l'immagine finita, e così anche i punti al sole prendono bordi sporchi.

## Costo in prestazioni

Da basso a medio. Il costo dipende dal numero di pixel e di letture di profondità, non da quanto è complessa la scena, quindi cresce con la risoluzione. In 4K i pixel sono quattro volte quelli del 1080p.

Per questo molti giochi la calcolano a **metà risoluzione**, cioè con un quarto dei pixel, e poi la allargano. La differenza si vede soprattutto sugli oggetti sottili. Usa poca memoria video, solo qualche immagine grande quanto lo schermo. L'AO in ray tracing costa molto di più.

## Quando usarla

- **Lasciala attiva.** Per quello che costa, aggiunge molto al realismo della scena.
- **Se puoi scegliere il metodo**, GTAO o HBAO+ sono di solito migliori del semplice SSAO.
- **Se ti servono più fotogrammi**, abbassane prima la qualità. Spegnila solo alla fine, dopo ombre, riflessi e nebbia volumetrica.
- **Nei giochi competitivi** molti la disattivano, per qualche fotogramma in più e per vedere meglio negli angoli bui.
- **Se vedi aloni scuri** intorno ai personaggi o all'erba, prova un altro metodo. Se il gioco non lo offre, a volte un livello più basso risulta più pulito.
- **Con l'illuminazione globale in ray tracing** spesso non fa nulla o non si può scegliere, perché quella calcola già il buio negli angoli.
