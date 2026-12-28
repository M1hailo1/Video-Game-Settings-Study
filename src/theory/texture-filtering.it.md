## Cos'è

Quasi ogni superficie in un gioco è una forma 3D piatta con sopra un'immagine, chiamata **texture**. Una texture è una griglia di quadratini colorati, così come uno schermo è una griglia di pixel. Per distinguerli, i quadratini di una texture si chiamano **texel**.

I texel e i pixel dello schermo quasi mai combaciano. Da vicino un texel può coprire decine di pixel. Da lontano un pixel può coprire centinaia di texel. Il **filtro delle texture** decide che colore riceve un pixel in entrambi i casi. Il caso più difficile è una superficie vista **molto di taglio**, come una strada, un pavimento o una parete che si allontana da te. Lì la texture è schiacciata molto di più in una direzione che nell'altra.

Un cattivo filtro si vede come texture a blocchi da vicino, rumore tremolante in lontananza o una strada che diventa una macchia sfocata a pochi metri da te. L'impostazione di solito si chiama **Filtro delle texture** o **Filtro anisotropico (AF)**, con opzioni come Bilineare, Trilineare, 2x, 4x, 8x e 16x.

## Come funziona

Il **filtro a punto (nearest)** è il metodo più semplice: ogni pixel prende il colore del solo texel più vicino al suo centro. Da vicino crea grandi blocchi dai bordi netti. In lontananza, dove un pixel copre molti texel, ne sceglie uno quasi a caso. Mentre ti muovi, a ogni fotogramma vince un texel diverso, quindi i motivi fini sfarfallano e formicolano. È l'aliasing delle texture, lo stesso problema che l'anti-aliasing risolve sui bordi.

Le **mipmap** risolvono il problema della distanza. Prima che il gioco inizi, ogni texture riceve una catena di copie più piccole, ognuna con metà della larghezza e dell'altezza della precedente (1024, 512, 256 e così via fino a 1×1 texel). Ogni copia è una media di quella più grande. Per ogni pixel la GPU sceglie la copia i cui texel sono grandi più o meno quanto il pixel, così un solo campione contiene già la media di tutto ciò che il pixel copre. L'intera catena costa solo un terzo di memoria in più della sola texture.

Il **filtro bilineare** mescola i 4 texel più vicini al centro del pixel, pesati per distanza, così da vicino le texture sembrano morbide e non a blocchi. Legge però da **una sola** mipmap alla volta. Dove la GPU passa alla copia successiva, più piccola, sul terreno si vede una linea in cui la texture diventa di colpo più sfocata. Attiva «Colori delle mipmap» nella demo per vedere queste fasce.

Il **filtro trilineare** fa un filtro bilineare nelle due mipmap più vicine e poi mescola i due risultati. Le linee nette diventano una sfumatura graduale. Costa 8 letture di texel invece di 4, cosa quasi gratuita sulle GPU moderne.

Entrambi hanno lo stesso punto debole. Una mipmap rimpicciolisce la texture allo stesso modo nelle due direzioni, ma una strada vista di taglio è schiacciata soprattutto nel senso della lunghezza. Da lontano un pixel può coprire 1 texel in larghezza e 16 lungo la strada. Per evitare lo sfarfallio la GPU deve scegliere la mipmap per il lato **più lungo**, quindi la texture si sfoca anche in larghezza, dove non serviva. Per questo la strada lontana diventa una macchia.

Il **filtro anisotropico** (AF) lo corregge. «Anisotropo» significa «non uguale in tutte le direzioni». Invece di un campione sfocato, la GPU ne prende diversi più nitidi, distribuiti lungo la direzione in cui la superficie si allontana. **2x, 4x, 8x e 16x** è il numero massimo di campioni per pixel, in altre parole quanto può essere schiacciata una superficie restando nitida. La GPU prende solo i campioni che servono a ogni pixel: una parete di fronte ne riceve uno, un tratto di strada lontano tutti e 16. Nella vista a colori della demo l'AF mantiene il livello di mipmap più nitido (rosso) molto più a lungo.

## Costo in prestazioni

| Filtro     | Letture di texel per pixel | Aspetto                                                |
| ---------- | -------------------------- | ------------------------------------------------------ |
| Punto      | 1                          | a blocchi da vicino, rumore tremolante in lontananza   |
| Bilineare  | 4                          | morbido, ma con fasce visibili dove cambiano le mipmap |
| Trilineare | 8                          | morbido, senza fasce, il terreno lontano è sfocato     |
| AF 2x-16x  | fino a 8 × 16 = 128        | nitido anche molto di taglio                           |

Quei numeri fanno paura, ma le unità di texture sono tra le parti più veloci di una GPU, e la maggior parte dei pixel richiede molti meno campioni del massimo. Su qualsiasi scheda video degli ultimi dieci anni o più, la differenza tra trilineare e AF 16x è di solito l'1-2% degli FPS, o proprio nulla. Guarda il tempo per fotogramma nella demo mentre cambi filtro. A differenza della **qualità** delle texture, il filtro non richiede nemmeno altra memoria video.

La principale eccezione è la grafica integrata e i PC portatili da gioco che dividono una memoria lenta con il processore. Lì l'AF può costare qualche fotogramma. Anche in quel caso 4x dà la maggior parte del beneficio.

## Quando usarlo

- **Impostalo a 16x** e dimenticatene. È il grande miglioramento più economico in quasi ogni gioco, soprattutto nei giochi di corse, nei mondi aperti e ovunque ci siano lunghe strade, pavimenti o terreni.
- **Su hardware debole o portatile**, usa **4x o 8x** prima di abbassare altro. Scendi al trilineare solo se conta davvero ogni fotogramma.
- **Non usare mai il filtro a punto**, a meno che il gioco non sia in pixel art fatta apposta a blocchi.
- **Se l'impostazione del gioco è scadente** (alcuni giochi escono ancora con un AF basso), puoi forzare 16x nel pannello di controllo di NVIDIA, AMD o Intel. Funziona nella maggior parte dei giochi DirectX 11 e precedenti, ma spesso viene ignorato da quelli DirectX 12 e Vulkan.
