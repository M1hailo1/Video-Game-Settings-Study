## Cos'è

L'obiettivo di una fotocamera, come la lente del tuo occhio, può mettere a fuoco una sola distanza alla volta. Le cose a quella distanza sono nitide, e più qualcosa è davanti o dietro, più è sfocato. L'intervallo che appare ancora nitido si chiama **profondità di campo**. Un ritratto con lo sfondo cremoso e sfocato ha poca profondità di campo; un paesaggio nitido dai fiori ai tuoi piedi fino alle montagne ne ha molta.

La telecamera di un gioco non ha un obiettivo, quindi di partenza tutto è perfettamente nitido. L'impostazione **Profondità di campo** riaggiunge la sfocatura ottica. I giochi la usano per guidare lo sguardo nei filmati, per sfocare il mondo quando miri o leggi una mappa, e per far sembrare una foto le scene piccole. È anche ciò che trasforma le luci intense sullo sfondo nelle forme morbide e tonde chiamate **bokeh** (dalla parola giapponese per «sfocatura»).

L'impostazione di solito si chiama **Profondità di campo** o **DOF**, con Attivato/Disattivato o Basso/Alto. Alcuni giochi la usano solo nei filmati e hanno un'opzione separata per quando giochi.

## Come funziona

La profondità di campo è un effetto di **post-elaborazione**. Agisce sull'immagine finita e usa il **buffer di profondità**, che il gioco ha già, per sapere quanto è lontano ogni pixel.

1. **Cerchio di confusione.** Per ogni pixel il gioco calcola quanto deve essere sfocato. Sul sensore di una vera fotocamera un punto fuori fuoco non appare come un punto ma come un piccolo disco, chiamato **cerchio di confusione**. La sua dimensione dipende dall'obiettivo: cresce con la differenza tra 1/distanza e 1/distanza di messa a fuoco, e con la dimensione dell'apertura dell'obiettivo, il **diaframma**. L'apertura si indica con un **numero f**: f/1.4 è un'apertura ampia con una sfocatura forte e una zona nitida sottile, f/16 una minuscola che tiene quasi tutto nitido. La vista «Mappa del fuoco» della demo mostra questa dimensione: arancione davanti al fuoco, blu dietro.
2. **Sfocatura.** Ogni pixel viene poi sfocato della sua quantità. Ci sono due modi comuni:
   - **Gaussiana** (economica, spesso «Basso»): tutta l'immagine viene sfocata una volta, di solito a metà risoluzione, e mescolata in ogni pixel secondo il suo cerchio di confusione. Le luci intense diventano macchie morbide, e un oggetto sfocato davanti a uno nitido mantiene un bordo netto, perché la sfocatura si mescola solo dove c'è l'oggetto stesso.
   - **Bokeh** (costosa, spesso «Alto»): ogni pixel raccoglie molti campioni in un disco intorno a sé e tiene quelli la cui sfocatura è abbastanza grande da raggiungerlo. Una piccola luce intensa si allarga così in un disco pieno grande quanto la sua sfocatura, proprio come in una foto, e gli oggetti sfocati in primo piano possono sconfinare su quelli nitidi dietro. Disporre i campioni in un esagono o in un ottagono invece che in un disco copia la forma delle lamelle di un vero obiettivo.
3. **Messa a fuoco.** I giochi scelgono la distanza in modi diversi: fissa nei filmati, su ciò che sta al centro dello schermo, o sul bersaglio a cui miri, di solito con una breve transizione come l'autofocus di una fotocamera. Nella demo puoi cliccare su qualsiasi cosa per metterla a fuoco.

## Costo in prestazioni

La versione gaussiana costa poco: qualche piccolo passaggio a metà risoluzione, circa 13 letture di texture per pixel nella demo. Il bokeh è molto più costoso, perché ogni pixel legge decine o centinaia di campioni. Per questo i giochi (e la demo) di solito lo calcolano a metà risoluzione, il che riduce il costo a un quarto, e molti saltano i pixel che sono già nitidi. Nella demo il bokeh costa comunque circa quattro volte più della sfocatura gaussiana.

Il costo cresce anche con la dimensione della sfocatura: un'apertura ampia significa dischi più grandi, che hanno bisogno di più campioni per sembrare uniformi. In un gioco tipico la profondità di campo costa qualche punto percentuale di FPS, di più nei filmati con molto bokeh.

## Quando usarla

- **Tienila attiva nei filmati e nelle modalità foto.** È lì che aggiunge di più e non costa nulla di importante.
- **Disattivala nei giochi competitivi** se sfoca lo sfondo mentre giochi: un nemico lontano e sfocato è più difficile da notare.
- **Disattivala se l'immagine ti sembra troppo morbida**, o se il gioco sfoca cose che vuoi vedere. Lo fanno in molti.
- **Per qualche fotogramma in più**, Basso è un buon compromesso: la sfocatura è più morbida ma molto più economica di Alto.
