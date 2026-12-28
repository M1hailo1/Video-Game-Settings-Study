## Cos'è

Un monitor non cambia la sua immagine tutta insieme. La disegna riga per riga, dall'alto in basso, un numero fisso di volte al secondo: 60 su un monitor a 60 Hz, 144 su uno a 144 Hz. La scheda video lavora al proprio ritmo e finisce i fotogrammi quando può.

Se un nuovo fotogramma arriva quando il monitor è a metà, la metà superiore dello schermo mostra il vecchio fotogramma e quella inferiore il nuovo. Quando la visuale si muove in fretta le due metà non combaciano, e l'immagine sembra tagliata. Si chiama **screen tearing**.

Il **V-Sync** (sincronizzazione verticale) fa aspettare la scheda video: un nuovo fotogramma si può mostrare solo quando il monitor ricomincia l'immagine dall'alto. Il tearing sparisce, ma l'attesa costa un po' di reattività, e a volte molti FPS.

## Come funziona

La scheda video tiene in memoria almeno due immagini. Il monitor legge il **front buffer**, mentre il fotogramma successivo si disegna nel **back buffer**. Quando il fotogramma è pronto, i due si scambiano. Il V-Sync decide quando può avvenire lo scambio.

- **Disattivato.** I buffer si scambiano appena il fotogramma è pronto, ovunque si trovi il monitor. Ogni fotogramma si mostra il prima possibile, ma quasi ogni scambio lascia un taglio.
- **Attivato.** Lo scambio aspetta la breve pausa tra due refresh (il **vertical blank**). Ogni refresh mostra un fotogramma intero.
- **Adattivo.** Si comporta come Attivato finché il gioco sta al passo con il monitor. Quando un fotogramma è in ritardo, si mostra subito, con un taglio, invece di aspettare il refresh successivo.

**Perché gli FPS possono dimezzarsi.** Con due buffer la scheda video non ha dove disegnare mentre un fotogramma pronto sta aspettando. Mettiamo che il monitor si aggiorni ogni 16,7 ms e che un fotogramma ne richieda 18. Manca il suo refresh per un soffio, aspetta il successivo e viene mostrato dopo 33,3 ms. Un gioco che potrebbe andare a 55 FPS ora va a 30. Imposta la demo su 60 Hz e 55 FPS e passa da Attivato ad Adattivo per vederlo.

Il **triple buffering** aggiunge una terza immagine, così la scheda può iniziare il fotogramma successivo mentre quello pronto aspetta. Gli FPS non crollano più subito alla metà, ma alcuni fotogrammi restano sullo schermo più a lungo di altri, quindi il movimento può sembrare irregolare. Usa anche un po' più di memoria. La demo usa due buffer.

La **frequenza di aggiornamento variabile** (G-Sync, FreeSync, VRR) ribalta l'idea: è il monitor ad aspettare la scheda video. Inizia un nuovo refresh quando un fotogramma è pronto, quindi non c'è tearing e quasi nessuna attesa. Funziona solo nell'intervallo del monitor, per esempio da 48 a 144 Hz.

**La demo** disegna da sola il tearing, su un monitor simulato. Il tuo browser vero è sempre sincronizzato con il tuo monitor vero, quindi su una pagina web non si può mostrare il tearing reale. Con la moviola, la linea bianca è il punto che il monitor sta disegnando ora, la striscia a sinistra mostra da quale fotogramma viene ogni parte dell'immagine, e le frecce rosse a destra segnano i tagli.

## Costo in prestazioni

Il V-Sync non richiede quasi lavoro in più, ma cambia quanti fotogrammi vedi:

| Il gioco potrebbe andare a | V-Sync disattivato | V-Sync attivato, 60 Hz | Adattivo, 60 Hz |
| -------------------------- | ------------------ | ---------------------- | --------------- |
| 120 FPS                    | 120                | 60                     | 60              |
| 60 FPS                     | 60                 | 60                     | 60              |
| 55 FPS                     | 55                 | 30                     | 55              |
| 35 FPS                     | 35                 | 30                     | 35              |

Aggiunge anche **input lag**: il gioco legge il mouse all'inizio di un fotogramma, e quello pronto poi aspetta di essere mostrato. A 60 Hz di solito è fino a un refresh (16,7 ms), e di più nei giochi che mettono in coda diversi fotogrammi in anticipo. Più veloce è il monitor, più breve è l'attesa. D'altra parte, mentre aspetta la scheda riposa, quindi consuma meno ed è più fresca e silenziosa.

## Quando usarlo

- **Monitor con G-Sync, FreeSync o VRR:** attiva prima quello. Molti tengono poi il V-Sync attivo nel driver e limitano gli FPS poco sotto la frequenza di aggiornamento, così il gioco non esce mai dall'intervallo del monitor.
- **Giochi più lenti e narrativi:** attivalo se i tuoi FPS restano sopra la frequenza di aggiornamento. L'immagine è calma e il ritardo si nota a fatica.
- **Sparatutto competitivi:** disattivalo. Un piccolo taglio è un problema minore di una reazione in ritardo.
- **FPS che oscillano intorno alla frequenza di aggiornamento:** usa Adattivo, o abbassa le impostazioni grafiche finché gli FPS restano sopra.
- **FPS molto sotto la frequenza di aggiornamento:** disattivalo, o limita il gioco a un numero che la divide esattamente, come 30 FPS a 60 Hz.
- **144 Hz e oltre:** i tagli ci sono ancora, ma ognuno dura meno, quindi molti non li notano più.
