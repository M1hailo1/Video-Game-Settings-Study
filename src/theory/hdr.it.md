## Cos'è

L'**HDR** (High Dynamic Range) è un'immagine con una distanza molto maggiore tra la parte più scura e quella più luminosa. Il sole, un'esplosione o un'insegna al neon possono essere davvero più luminosi di una parete bianca, invece di finire tutti ugualmente bianchi. L'immagine normale a cui eravamo abituati si chiama **SDR** (Standard Dynamic Range).

L'HDR non è solo un'impostazione del gioco. Deve supportarlo tutta la catena: il gioco, il sistema operativo, il cavo e soprattutto **lo schermo**. Se lo schermo non è abbastanza buono, l'HDR può essere peggiore che da spento.

## Come funziona

### Nit

La luminosità di uno schermo si misura in **nit** (candele per metro quadrato). Un monitor normale arriva di solito a 250-400 nit, e le parti più luminose di un buono schermo HDR arrivano a 1000 e oltre. Il mondo reale va molto più in là: una nuvola al sole ha circa 10.000 nit, e il sole più di un miliardo.

L'SDR non dice quanti nit deve avere qualcosa. Manda solo un numero da 0 a 255, dove 255 significa «il bianco massimo dello schermo». L'HDR di solito usa una curva chiamata **PQ**, in cui ogni numero indica una quantità esatta di nit, fino a 10.000.

### Tone mapping

Al suo interno un gioco calcola la luce con differenze enormi, anche quando l'HDR è disattivato. Prima di mostrare l'immagine deve comprimerla in ciò che lo schermo può fare, e questo si chiama **tone mapping**.

Con l'SDR c'è pochissimo spazio, quindi tutto ciò che è luminoso si ammassa vicino al bianco. Nella demo perdi la forma delle nuvole intorno al sole e le insegne al neon impallidiscono, perché ogni colore è già vicino al massimo. Con l'HDR c'è più spazio in alto, quindi il gioco deve comprimere solo le parti più luminose.

Meno può fare il tuo schermo, prima deve iniziare la compressione. Per questo i giochi chiedono la **luminosità massima** dello schermo. Se inserisci un valore troppo alto, le parti più luminose diventano una macchia bianca uniforme. Se è troppo basso, butti via quello che hai pagato.

### Bianco carta

Il **bianco carta** (paper white) è la luminosità di una normale superficie bianca, come un foglio di carta, e di solito anche dell'interfaccia. Circa 200 nit vanno bene per la maggior parte delle stanze. Se è troppo alto, i menu abbagliano e il sole non risalta più rispetto a loro. In alcuni giochi questo cursore cambia solo l'interfaccia, come nella nostra demo, in altri schiarisce tutta l'immagine.

### Più colori e più gradini

Di solito l'HDR porta con sé altre due cose:

- **Una gamma di colori più ampia.** Rosso, verde e blu possono essere più saturi di quelli normali (sRGB).
- **10 bit per colore** invece di 8, quindi 1024 gradini invece di 256. Senza, vedresti strisce nel cielo, perché lo stesso numero di gradini dovrebbe coprire un intervallo molto più ampio.

Nella nostra demo non puoi vedere né l'una né l'altra, perché mostra un'immagine normale.

### HDR10, HDR10+ e Dolby Vision

Sono i formati in cui viene inviata l'immagine. **HDR10** è quello di base e lo supporta quasi tutto. **HDR10+** e **Dolby Vision** inviano anche dati su ogni scena, così lo schermo può adattarsi meglio.

### Perché a volte l'HDR è brutto

I monitor economici spesso scrivono «HDR» solo perché accettano il segnale. L'etichetta **DisplayHDR 400** non richiede che la retroilluminazione sia divisa in zone, quindi quando deve brillare il sole si schiarisce tutto lo schermo e il nero diventa grigio. Per il vero HDR serve un **OLED**, in cui ogni pixel si illumina da solo, o uno schermo con molte zone di retroilluminazione (**Mini LED**).

### Su questa demo

Una normale immagine web non può mostrare il vero HDR su uno schermo SDR, quindi questa è una **simulazione**. Qui il bianco del tuo schermo rappresenta 2000 nit, quindi tutto appare più scuro di com'è davvero, e il bianco SDR sembra grigio chiaro. I rapporti tra le opzioni sono calcolati come in un gioco. Attiva la mappa di luminanza per vedere quanti nit ha ogni parte.

## Costo in prestazioni

Molto piccolo. Il gioco calcola già la luce in una gamma ampia, quindi cambia solo l'ultimo passo. L'immagine finale può occupare un po' più di memoria. La differenza di solito è troppo piccola per notarla.

Può costare un po' di più ciò che **converte** in HDR un gioco SDR, soprattutto se usa l'IA, come RTX HDR. L'HDR automatico di Windows è più economico.

## Quando usarlo

- **Se hai un OLED, un Mini LED o una TV con un buon HDR**, attivalo. È uno dei miglioramenti più grandi dell'immagine che quasi non costa prestazioni.
- **Se il tuo monitor dice solo «HDR» o DisplayHDR 400**, confronta i due. Lì spesso è migliore l'SDR.
- **Attiva prima l'HDR in Windows**, poi nel gioco. Molti giochi altrimenti non offrono l'opzione.
- **Fai la calibrazione.** Windows ha l'app gratuita Windows HDR Calibration, e molti giochi hanno una propria schermata. Inserisci la vera luminosità massima del tuo schermo.
- **Se l'immagine è pallida e grigia**, probabilmente l'HDR è attivo solo in un punto, per esempio in Windows ma non nel gioco.
- **Nei giochi competitivi** molti lo lasciano disattivato, perché vogliono un'immagine sempre uguale e zone scure facili da vedere.
