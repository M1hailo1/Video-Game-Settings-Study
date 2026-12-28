## Cos'è

La **generazione di fotogrammi** aggiunge fotogrammi inventati tra quelli che il gioco ha davvero disegnato. Il gioco disegna 60 fotogrammi al secondo, la scheda video ne aggiunge uno ogni due, e lo schermo ne mostra 120. Il movimento sembra più fluido, ma il gioco in sé non va più veloce.

Nel menu la trovi come **DLSS Frame Generation** (NVIDIA), **FSR Frame Generation** (AMD) o **XeSS Frame Generation** (Intel). Accanto a volte c'è un moltiplicatore:

| Moltiplicatore | Fotogrammi generati tra due reali | Da 60 FPS reali | Quota di immagini inventate |
| -------------- | --------------------------------- | --------------- | --------------------------- |
| 2x             | 1                                 | 120             | 50%                         |
| 3x             | 2                                 | 180             | 67%                         |
| 4x             | 3                                 | 240             | 75%                         |

## Come funziona

### Due fotogrammi e la strada tra loro

Se la scheda si limitasse a mescolare due immagini, vedresti tutto doppio e semitrasparente. Per questo deve sapere **dove stava andando ogni cosa**:

1. **Il gioco disegna due fotogrammi reali.** Insieme a ciascuno fornisce anche i **vettori di moto**: quanto si è spostato ogni pixel dal fotogramma precedente. L'upscaling usa gli stessi dati.
2. **I vettori vengono portati a metà strada.** Se un palo si è spostato di 20 pixel, nel fotogramma a metà deve trovarsi al decimo pixel.
3. **I colori si prendono da entrambi i fotogrammi.** Ogni pixel segue il suo vettore all'indietro nel fotogramma più vecchio e in avanti in quello più nuovo, e i due colori si mescolano.
4. **Si riempiono i vuoti.** Quando l'auto si sposta, scopre un pezzo di strada che si vede solo in uno dei due fotogrammi. Anche ai bordi dello schermo alcune cose non ci sono in entrambi. Lì la scheda deve indovinare.

### Dove sbaglia

Metti in pausa la demo e scorri le immagini una per una. Gli errori sono sempre negli stessi punti:

- **Ruote.** Un vettore è una linea retta, e una ruota gira in cerchio. Se tra due fotogrammi fa mezzo giro, il percorso dritto passa proprio per il suo centro, e la ruota si sfalda.
- **Ombre.** Il vettore dice come si muove la **strada**, non l'ombra che ci sta sopra. Così l'ombra dell'auto viene trascinata indietro insieme all'asfalto e compare due volte.
- **Bordi delle cose in movimento**, dove si scopre lo sfondo.
- **L'interfaccia del gioco.** Se il tachimetro è già nell'immagine, la scheda crede che sia dipinto sull'erba dietro e lo trascina con sé. Per questo i giochi fatti bene aggiungono l'interfaccia **dopo** la generazione.

Più fotogrammi reali ci sono, meno si muove tutto tra l'uno e l'altro, e più piccoli sono gli errori. Nella demo confronta 15 e 60 FPS.

### Dove entra in gioco l'IA

Il DLSS non si affida solo ai vettori del gioco. Confronta anche le due immagini e ci cerca il movimento (_flusso ottico_), così può seguire anche ombre e riflessi. Poi una **rete neurale** decide di quali dati fidarsi. Anche FSR 3 usa il flusso ottico, ma con regole scritte a mano, mentre le versioni più recenti di FSR e XeSS usano anch'esse una rete.

### Perché la risposta non è più rapida

Un fotogramma intermedio si può creare solo quando esistono **entrambi** quelli reali. Quindi la scheda finisce un fotogramma nuovo, ma non lo mostra subito: prima vengono quelli generati, e solo dopo quello nuovo. Guarda le linee inclinate nella demo: con la generazione attiva sono più lunghe.

| 30 FPS reali | Mostrati | Ritardo nella demo |
| ------------ | -------- | ------------------ |
| Disattivato  | 30 FPS   | 33 ms              |
| 2x           | 60 FPS   | 50 ms              |
| 4x           | 120 FPS  | 58 ms              |
| 60 FPS reali | 60 FPS   | 17 ms              |

Inoltre i fotogrammi generati non sanno nulla della tua ultima mossa. Se premi il freno, mostrano ancora la vecchia traiettoria. Per questo 60 FPS generati sembrano 60 a vederli, ma alle mani ne sembrano 30 o un po' peggio.

Per compensare parte del ritardo, insieme alla generazione i giochi attivano **NVIDIA Reflex**, **AMD Anti-Lag 2** o **Intel XeLL**. Impediscono ai fotogrammi di aspettare in coda, e funzionano anche senza generazione.

### Nel gioco o nel driver

Esiste anche una versione che funziona in ogni gioco, dal driver o da un programma separato: **AFMF** (AMD), **Smooth Motion** (NVIDIA) e **Lossless Scaling**. Non ricevono dal gioco né i vettori di moto né l'interfaccia separata. Hanno solo l'immagine finita, quindi sbagliano di più. Se il gioco ha la propria opzione, usa quella.

### Su questa demo

I fotogrammi della demo vengono davvero generati sulla tua scheda video, da due fotogrammi disegnati e dai loro vettori di moto. È la **nostra versione semplificata**, senza flusso ottico e senza IA, quindi l'ombra e le ruote sono peggiori che in DLSS o FSR. La vista _Errori_ disegna in più il fotogramma reale di quell'istante e li confronta, cosa che un gioco non può fare.

Il ritardo è calcolato, non misurato. La demo ignora anche il tempo che richiede la generazione stessa.

## Costo in prestazioni

Un fotogramma generato costa molto meno di uno reale, ma non è gratis. La scheda spende per ciascuno qualche millisecondo o meno, e quel tempo viene tolto al gioco. Così da 60 FPS spesso si arriva a circa 100-110 invece che a 120, perché il numero di fotogrammi **reali** cala un po', a 50 o 55. Anche per questo il ritardo cresce.

- **Se il collo di bottiglia è il processore**, la generazione aiuta di più: la scheda ha tempo libero, e il processore non partecipa ai fotogrammi generati.
- **Se la scheda video è già al 100%**, il guadagno è minore. Attiva prima l'upscaling.
- Occupa qualche centinaio di megabyte di **memoria video**. Se la memoria è già piena, il gioco può iniziare ad andare a scatti.

## Quando usarla

- **Raggiungi prima almeno 60 FPS reali**, con l'upscaling o abbassando le impostazioni. Sotto quella soglia gli errori sono più grandi e il ritardo è sgradevole. La generazione rende più fluido un gioco che va bene, ma non ne salva uno lento.
- **Ti serve uno schermo veloce.** Su uno schermo a 60 Hz non c'è posto per i fotogrammi in più. 2x ha senso da 120 Hz, e 4x da 240 Hz.
- **Nei giochi più lenti per giocatore singolo** è un'ottima opzione, soprattutto con il ray tracing.
- **Nei giochi competitivi** lasciala disattivata. Lì la risposta conta più della fluidità.
- **Con un controller** il ritardo si nota meno che con il mouse.
- **Attiva Reflex o Anti-Lag** se il gioco non lo fa da solo.
- **Quando confronti gli FPS**, controlla se sono contati anche i fotogrammi generati. 120 FPS con la generazione non sono 120 FPS reali.
