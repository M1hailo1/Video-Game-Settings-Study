## Cos'è

Un gioco non manda «il suono» come un unico segnale. Manda una serie di **canali**, uno per ogni altoparlante che si aspetta tu abbia. L'impostazione **Configurazione altoparlanti** dice al gioco quale deve essere quella serie:

- **Cuffie**: due canali, uno per orecchio, filtrati in modo che i suoni sembrino arrivare da tutto intorno (vedi Audio spaziale).
- **Stereo**: due canali, **sinistro** e **destro**, per due altoparlanti o una TV.
- **5.1**: cinque altoparlanti completi intorno a te (anteriore sinistro, **centrale**, anteriore destro e due **surround** un po' dietro di te) più un **subwoofer** per i bassi profondi. Il «.1» è il subwoofer: porta solo le note più basse, quindi conta come un decimo di canale.
- **7.1**: come il 5.1, ma i surround si spostano ai tuoi lati e altri due altoparlanti stanno dietro di te.

L'impostazione deve corrispondere a ciò che hai davvero. Se non corrisponde, il gioco e il tuo impianto non sono d'accordo su dove va ogni suono, e per strada si perde qualcosa.

## Come funziona

**Il gioco colloca ogni suono tra gli altoparlanti.** Di ogni suono conosce la direzione rispetto a te. Lo manda quindi ai due altoparlanti ai lati di quella direzione, di più al più vicino. Un elicottero dritto davanti a te suona dall'altoparlante centrale. Quando si sposta a destra, passa gradualmente dal centrale all'anteriore destro, poi al surround destro, e così via intorno a te. Si chiama **panning**. La potenza totale resta uguale, quindi il suono mantiene il suo volume mentre si muove.

**Lo stereo può spostare i suoni solo tra sinistra e destra.** Un suono dietro di te finisce nello stesso punto di uno davanti, al centro. Per questo lo stereo non distingue il davanti dal dietro.

**I dialoghi di solito hanno un canale tutto loro.** Nel 5.1 e nel 7.1 le voci vanno all'altoparlante **centrale**, quindi restano chiare e davanti a te qualunque cosa succeda intorno. In stereo si dividono in parti uguali tra sinistra e destra, e così sembrano venire dal centro.

**Il subwoofer riceve solo i bassi profondi.** Esplosioni, motori e il battito del rotore di un elicottero gli arrivano attraverso un filtro che lascia solo i bassi, di solito sotto circa 120 Hz. Di suoni così bassi sentiamo appena la direzione, quindi un solo subwoofer può stare in qualsiasi punto della stanza.

**Quando l'impostazione e l'impianto non corrispondono:**

- **Più canali che altoparlanti** (per esempio 7.1 su due altoparlanti): i canali in più non hanno dove andare. Spesso Windows o un sintoamplificatore li mescola negli altoparlanti che hai, e così si salva il suono ma non la direzione: tutto ciò che è dietro ora arriva da davanti. Se nessuno li mescola, si perdono e basta. La mancanza del canale centrale è la causa classica di «non sento i dialoghi». La demo mostra questo secondo caso, così puoi vedere cosa c'era nei canali persi.
- **Meno canali che altoparlanti** (per esempio stereo su 5.1): gli altoparlanti in più non ricevono nulla e restano muti. Alcuni sintoamplificatori possono fare l'**upmix**, cioè indovinare cosa mandare loro, ma le direzioni reali del gioco sono perse.
- **Modalità cuffie sugli altoparlanti**: il gioco filtra il suono come se entrasse direttamente in ogni orecchio. Dagli altoparlanti ogni orecchio sente anche l'altro altoparlante e la stanza, quindi il filtro dà al suono una strana coloritura invece di collocarlo intorno a te.
- **Stereo o surround in cuffia**: lo stereo funziona, ma senza davanti e dietro. I canali surround vengono mescolati in due, e così si perdono di nuovo le stesse direzioni. La modalità cuffie del gioco fa molto meglio.

Nella demo il pannello elenca ogni canale e dice se suona, è perso o resta muto. I canali persi appaiono nella stanza come contorni rossi dove il gioco si aspettava un altoparlante. La demo ricrea intorno a te ogni altoparlante del tuo impianto con gli stessi filtri di Audio spaziale, quindi in cuffia senti dove si trova ciascuno.

## Costo in prestazioni

Nulla degno di nota. Il gioco calcola comunque la direzione di ogni suono, e dividerlo tra due, sei o otto canali richiede poche moltiplicazioni per suono. La modalità cuffie costa un po' di più, perché filtra ogni suono per ciascun orecchio, ma anche questo è minimo accanto alla grafica.

## Quando usarla

- **Imposta esattamente quello che hai.** Cuffie per qualsiasi cuffia, Stereo per due altoparlanti, una TV o un portatile, 5.1 o 7.1 solo se sono collegati davvero tanti altoparlanti.
- **Controlla anche Windows.** Nelle impostazioni audio la configurazione del tuo dispositivo di uscita (Stereo, 5.1 o 7.1) deve corrispondere a quella del gioco. Molti giochi la leggono da lì, e quella sbagliata può tagliare dei canali prima ancora che il gioco possa dire la sua.
- **Con una TV o una soundbar,** usa Stereo, a meno che non abbia davvero altoparlanti surround. La maggior parte delle TV riduce comunque il surround.
- **In cuffia usa la modalità Cuffie del gioco**, o Stereo con l'audio spaziale attivo. Non scegliere 7.1 per un audio «migliore»: due orecchie non possono sentire otto canali senza il filtro che la modalità cuffie applica già.
- **Se i dialoghi spariscono o sono molto bassi,** probabilmente si perde il canale centrale. Imposta il gioco e Windows sulla stessa configurazione, o passa entrambi a Stereo.
