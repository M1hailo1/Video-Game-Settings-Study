## Cos'è

**Upscaling** significa che il gioco disegna un'immagine più piccola dello schermo e poi la ingrandisce. Meno pixel vogliono dire meno lavoro per la scheda video e più FPS. Il trucco sta nell'ingrandimento: invece di allargare semplicemente l'immagine, gli upscaler moderni **ricostruiscono** i dettagli che mancano.

Nel menu lo trovi quasi sempre con il nome della tecnologia: **DLSS** (NVIDIA), **FSR** (AMD) o **XeSS** (Intel). Invece di una risoluzione scegli un livello di qualità:

| Livello           | Quota di larghezza e altezza | Quota di pixel | Disegnato per uno schermo 1440p | Disegnato per uno schermo 4K |
| ----------------- | ---------------------------- | -------------- | ------------------------------- | ---------------------------- |
| Qualità           | 67%                          | 44%            | 1707 × 960                      | 2560 × 1440                  |
| Bilanciato        | 59%                          | 35%            | 1506 × 847                      | 2259 × 1271                  |
| Prestazioni       | 50%                          | 25%            | 1280 × 720                      | 1920 × 1080                  |
| Ultra prestazioni | 33%                          | 11%            | 853 × 480                       | 1280 × 720                   |

I numeri cambiano un po' da una tecnologia all'altra. Il testo e l'interfaccia di solito si disegnano a piena risoluzione, sopra l'immagine finita, quindi restano nitidi.

## Come funziona

### Un fotogramma: FSR 1

Il metodo intelligente più semplice guarda solo il fotogramma attuale. Per ogni nuovo pixel trova la direzione del bordo che passa lì, e poi fa la media dei pixel vicini **lungo** quel bordo, non attraverso. Per questo le linee oblique sono più lisce che in un'immagine allargata. Alla fine rende tutto più nitido.

È veloce e funziona su qualsiasi scheda, ma ha un limite: se un cavo sottile è caduto tra i pixel e non è stato disegnato, il metodo non ha modo di sapere che esiste. Guarda i raggi della ruota panoramica nella demo.

### Molti fotogrammi: FSR 2, DLSS e XeSS

È da qui che viene il grande salto di qualità. I dettagli mancanti si trovano nei **fotogrammi precedenti**:

1. **Jitter della telecamera.** A ogni fotogramma la telecamera si sposta di una parte di pixel. Tu non lo noti, ma ogni fotogramma coglie punti leggermente diversi. Un cavo non disegnato in questo fotogramma sarà in uno dei prossimi.
2. **Vettori di moto.** Per ogni pixel il gioco dice quanto si è spostato dall'ultimo fotogramma. È così che l'upscaler sa dove cercare nella vecchia immagine lo stesso pezzo di ruota panoramica. Nella demo puoi vederli come colori.
3. **Scarto dei vecchi pixel.** A volte il vecchio colore non è più giusto: qualcosa si è spostato e ha scoperto ciò che c'era dietro, o la luce è cambiata. Quei pixel vanno buttati, altrimenti lasciano dietro di sé un **fantasma**.
4. **Accumulo.** Ciò che resta si fonde con il nuovo fotogramma. Dopo una decina di fotogrammi l'immagine ha più dettagli di quanti ne abbia ciascuno da solo.

Il terzo passo è il più difficile. Se l'upscaler scarta troppo poco, compaiono scie. Se scarta troppo, le linee sottili sfarfallano e l'immagine torna a essere ciò che è stato davvero disegnato. Nella demo ruota in fretta la telecamera e vedrai l'immagine sfaldarsi per un attimo.

### Dove entra in gioco l'IA

FSR 2 e FSR 3 decidono cosa tenere con regole scritte a mano. DLSS, XeSS e FSR 4 lasciano la decisione a una **rete neurale** addestrata su un numero enorme di immagini. Indovina meglio cosa buttare, quindi ci sono meno scie e le linee sottili sono più stabili. La rete non disegna il gioco con la fantasia. Lavora con gli stessi pixel, vettori di moto e vecchi fotogrammi.

Per questo dipendono dalla scheda:

- **DLSS** funziona solo sulle schede NVIDIA RTX.
- **FSR 1, 2 e 3** funzionano su quasi qualsiasi scheda. **FSR 4** richiede ufficialmente schede Radeon più recenti.
- **XeSS** funziona su schede di tutti i produttori, ma su Intel Arc usa una versione migliore.

### DLAA e AA nativo

La stessa tecnologia può lavorare senza ridurre la risoluzione. In quel caso non porta FPS, ma fa da ottimo anti-aliasing. NVIDIA lo chiama **DLAA**, e con FSR si chiama **Native AA**.

### Non è la stessa cosa della generazione di fotogrammi

L'upscaling riempie i **pixel** dentro un fotogramma, mentre la **generazione di fotogrammi** inserisce interi fotogrammi nuovi tra quelli reali. Nel menu sono spesso vicini e condividono il nome (DLSS, FSR), ma sono due impostazioni separate. L'upscaling riduce anche l'input lag, perché i fotogrammi reali arrivano prima. La generazione no.

### Su questa demo

L'opzione FSR 1 segue l'algoritmo pubblicato da AMD. Quella temporale è la **nostra versione semplificata** con regole scritte a mano, quindi non è DLSS né FSR 2, che sono migliori, soprattutto in movimento. Il principio è lo stesso.

La scena è piccola e le schede veloci la sentono appena. Per questo c'è l'opzione **Gioco pesante**, che dà lavoro in più a ogni pixel disegnato. Il lavoro è regolato sulla tua scheda in modo che l'immagine intera richieda circa 25 ms. Da lì in poi le differenze tra i livelli sono misurate davvero.

## Costo in prestazioni

L'upscaling in sé costa qualcosa: di solito circa un millisecondo o meno su una scheda recente, e di più su una vecchia o in 4K. Ciò che fa risparmiare è di solito molto di più.

- **Se il collo di bottiglia è la scheda video**, il livello Qualità porta spesso dal 30 al 50% di FPS in più, e Prestazioni ancora di più. Il guadagno è massimo con il ray tracing, dove ogni pixel è molto costoso.
- **Se il collo di bottiglia è il processore**, non guadagnerai quasi nulla. Il processore ha lo stesso lavoro a qualsiasi risoluzione.
- Non ottieni mai quanto suggerisce la quota di pixel, perché parte del lavoro (ombre, geometria, l'upscaler stesso) non dipende dalla risoluzione.

Di solito occupa qualche centinaio di megabyte di memoria o meno, per la storia dei fotogrammi e la rete. D'altra parte, l'immagine più piccola ne libera un po'.

## Quando usarlo

- **Prima scelta:** DLSS se hai una scheda RTX, FSR 4 se la tua Radeon lo supporta, altrimenti la versione più recente di XeSS o FSR offerta dal gioco. Lascia FSR 1 per ultimo.
- **Su uno schermo 1080p** resta su Qualità. Lì Prestazioni disegna solo 960 × 540, troppo poco per ricostruire.
- **Su uno schermo 1440p** Qualità è la scelta sicura, e Bilanciato se ti serve di più.
- **Su uno schermo 4K** anche Prestazioni è bello, perché parte da 1080p.
- **Se hai già abbastanza FPS**, prova DLAA o Native AA al posto del normale TAA.
- **Se l'immagine è morbida**, aggiungi un po' di nitidezza. Se vedi contorni chiari intorno agli oggetti, è troppa.
- **Se vedi scie** dietro le cose in movimento, sali di un livello o prova un altro upscaler.
- **Nei giochi competitivi** più FPS e meno input lag sono utili, ma controlla che gli avversari lontani si vedano ancora bene.
