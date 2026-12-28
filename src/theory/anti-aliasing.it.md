## Cos'è

Uno schermo è una griglia di pixel quadrati, e ogni pixel può mostrare un solo colore. Quando il bordo di un oggetto attraversa la griglia in diagonale, ogni pixel lungo il bordo deve scegliere: è l'oggetto o lo sfondo? Il risultato è una scaletta di gradini netti invece di una linea pulita. Questi gradini si chiamano **scalettature** (in inglese _jaggies_), e l'effetto si chiama **aliasing**.

In movimento l'aliasing peggiora. Quando un oggetto o la telecamera si muovono, i gradini saltano da un pixel all'altro, quindi i bordi sembrano formicolare e gli oggetti sottili (cavi, recinzioni, erba, ringhiere lontane) sfarfallano o si spezzano in trattini. In molti giochi questo tremolio distrae più delle scalettature stesse.

**Anti-aliasing** (AA) è il nome di tutte le tecniche che nascondono questi gradini. Di solito i giochi ne offrono diverse, con sigle come FXAA, SMAA, MSAA o TAA.

## Come funziona

La radice del problema è che un pixel viene controllato in **un solo punto**, il suo centro. Ciò che copre quel punto decide il colore di tutto il pixel. Tutti i metodi di anti-aliasing o controllano più punti per pixel, o cercano di indovinare cosa avrebbero mostrato più punti.

Il **supersampling (SSAA)** è il più semplice e il migliore: si disegna tutta l'immagine a una risoluzione più alta (per esempio con 4 volte i pixel) e poi se ne fa la media. Ogni pixel riceve più campioni, quindi i bordi diventano sfumature graduali. È anche il più costoso, e per questo sopravvive soprattutto come scala di rendering sopra il 100% (vedi la pagina Risoluzione).

L'**MSAA (Multisample AA)** è una scorciatoia ingegnosa che le GPU eseguono in hardware. Controlla 2, 4 o 8 punti per pixel per scoprire _quanta parte_ del pixel è coperta da un triangolo, ma calcola l'illuminazione una sola volta per pixel. Così lavora di più solo sui bordi degli oggetti. I punti deboli: non può ammorbidire i bordi che stanno dentro una texture (come la rete metallica della demo, che è un'immagine piatta con dei buchi) e non aiuta con i riflessi lucidi che sfarfallano. Inoltre si adatta male al _deferred rendering_, una tecnica usata dalla maggior parte dei giochi moderni, quindi sta scomparendo dai giochi nuovi.

L'**FXAA (Fast Approximate AA)** lavora invece sull'immagine finita. Cerca i punti in cui la luminosità cambia bruscamente e sfoca lungo di essi. Costa pochissimo e funziona su tutto, anche sulla rete, ma non sa distinguere un bordo seghettato da un dettaglio fine, quindi ammorbidisce anche testo e texture.

L'**SMAA (Subpixel Morphological AA)** lavora anch'esso sull'immagine finita, ma è più intelligente: riconosce la forma dei gradini (a L, a Z e a U) e mescola solo dove c'è davvero un bordo. Dà risultati più puliti dell'FXAA e con meno sfocatura, a un costo un po' più alto.

Il **TAA (Temporal AA)** distribuisce i campioni aggiuntivi nel **tempo**. A ogni fotogramma la telecamera si sposta di una minuscola frazione di pixel (si chiama _jitter_), quindi ogni fotogramma controlla un punto diverso dentro ogni pixel. Il nuovo fotogramma si fonde con il risultato precedente, e dopo pochi fotogrammi ogni pixel ha la media di molti campioni, quasi come nel supersampling, quasi gratis. La difficoltà è il movimento: quando qualcosa si sposta, i vecchi fotogrammi lo mostrano altrove. I giochi usano i _vettori di moto_ (quanto si è spostato ogni pixel) per seguire gli oggetti e scartano i vecchi colori che non vanno più bene. Quando non ci riescono si ha il **ghosting** (scie deboli dietro gli oggetti in movimento) e un'immagine in generale più morbida. Il TAA della demo non ha vettori di moto, quindi lascia più scie sul mulino in moto di quante ne lascerebbe un gioco.

Il TAA è la base degli **upscaler** moderni (DLSS, FSR, XeSS): usano la stessa storia di fotogrammi spostati per ricostruire un'immagine nitida da una più piccola. In molti giochi nuovi l'upscaler _è_ l'impostazione dell'anti-aliasing. Hanno una pagina tutta loro.

## Costo in prestazioni

| Metodo      | Costo                     | Qualità                                                 |
| ----------- | ------------------------- | ------------------------------------------------------- |
| Disattivato | nessuno                   | bordi a scaletta che sfarfallano                        |
| FXAA        | molto basso               | bordi lisci, ma tutta l'immagine si ammorbidisce        |
| SMAA        | basso                     | bordi puliti, poca sfocatura, nessun aiuto in movimento |
| TAA         | basso                     | molto liscio, anche in movimento; morbido, con scie     |
| MSAA 2x-8x  | da medio ad alto          | bordi degli oggetti nitidi e puliti; ignora le texture  |
| SSAA / 200% | molto alto (4× il lavoro) | il migliore, ammorbidisce tutto                         |

Il costo dell'MSAA cresce con il numero di campioni e con la risoluzione dello schermo, perché la GPU deve conservare ogni campione: 8x significa otto volte la memoria per l'immagine. FXAA, SMAA e TAA costano più o meno lo stesso con qualsiasi impostazione, una frazione di millisecondo su una GPU moderna. Guarda il tempo per fotogramma nella demo mentre cambi metodo (con Ingrandimento pixel su No, per vedere il costo reale).

## Quando usarlo

- **Usa il TAA** (o l'upscaler del gioco: DLSS, FSR o XeSS) nella maggior parte dei giochi moderni. Spesso sono costruiti intorno a esso: capelli, fogliame e alcuni effetti di luce sono pensati per essere ammorbiditi dal TAA e senza sembrano rotti. Se l'immagine è troppo morbida, cerca un cursore **Nitidezza**.
- **Usa l'MSAA 4x** nei giochi più vecchi o più semplici (e in molti giochi di corse e VR) che lo offrono, se la tua GPU lo regge. È l'opzione più nitida.
- **Usa l'SMAA** se non ti piacciono la sfocatura e le scie del TAA, per esempio negli sparatutto competitivi veloci. L'**FXAA** è l'ultima risorsa per l'hardware debole.
- **Disattivalo** solo su schermi ad altissima risoluzione (4K su un monitor piccolo), dove i pixel sono così piccoli che i gradini si vedono appena, o quando ti serve ogni singolo fotogramma.
- **Non sommare i metodi** senza motivo: l'FXAA sopra il TAA aggiunge solo altra sfocatura.
