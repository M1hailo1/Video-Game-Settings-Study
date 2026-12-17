## Šta je to

Objektiv kamere, kao i sočivo u tvom oku, može da izoštri samo jednu udaljenost odjednom. Stvari na toj udaljenosti su oštre, a što je nešto dalje ispred ili iza nje, to je mutnije. Opseg koji i dalje izgleda oštro zove se **dubinska oštrina** (depth of field). Portret sa mekom, zamućenom pozadinom ima malu dubinsku oštrinu, a pejzaž koji je oštar od cveća kod tvojih nogu do planina ima veliku.

Kamera u igri nema objektiv, pa je podrazumevano sve savršeno oštro. Podešavanje **Depth of Field** vraća zamućenje objektiva. Igre ga koriste da usmere tvoj pogled u animacijama, da zamute svet kad nišaniš ili čitaš mapu, i da male scene izgledaju kao fotografija. Ono takođe pretvara jaka svetla u pozadini u meke, okrugle oblike koji se zovu **bokeh** (od japanske reči za „zamućenje”).

Podešavanje se obično zove **Depth of Field** ili **DOF**, kao uključeno/isključeno ili Low/High. Neke igre ga koriste samo u animacijama i imaju posebnu opciju za igranje.

## Kako radi

Dubinska oštrina je **post-processing** efekat. Radi na gotovoj slici i koristi **bafer dubine**, koji igra ionako ima, da zna koliko je svaki piksel daleko.

1. **Krug nejasnoće.** Za svaki piksel igra izračuna koliko treba da bude mutan. Tačka van fokusa se na senzoru prave kamere ne vidi kao tačka nego kao mali krug, koji se zove **krug nejasnoće** (circle of confusion). Njegova veličina zavisi od objektiva: raste sa razlikom između 1/udaljenost i 1/udaljenost fokusa, i sa veličinom otvora objektiva, **blende**. Blenda se zadaje kao **f-broj**: f/1.4 je širok otvor sa jakim zamućenjem i tankom oštrom zonom, a f/16 sićušan otvor koji drži skoro sve oštrim. Prikaz „Mapa fokusa” u demou pokazuje ovu veličinu: narandžasto ispred fokusa, plavo iza njega.
2. **Zamućivanje.** Svaki piksel se onda zamuti za svoju meru. Postoje dva česta načina:
   - **Gausovo** (jeftino, često „Low”): cela slika se jednom zamuti, obično u pola rezolucije, i umeša u svaki piksel prema njegovom krugu nejasnoće. Jaka svetla postanu meke mrlje, a mutan objekat ispred oštrog zadrži oštru ivicu, jer se zamućenje meša samo tamo gde je sam objekat.
   - **Bokeh** (skupo, često „High”): svaki piksel skupi mnogo uzoraka u krugu oko sebe i zadrži one čije je zamućenje dovoljno veliko da do njega dopre. Sićušno jako svetlo se tako raširi u pun krug veličine svog zamućenja, baš kao na fotografiji, a mutni objekti ispred mogu da se preliju preko oštrih iza njih. Kad se uzorci rasporede u šestougao ili osmougao umesto u krug, dobija se oblik lamela blende pravog objektiva.
3. **Fokus.** Igre biraju udaljenost fokusa na različite načine: fiksno u animacijama, na onome što je u sredini ekrana, ili na metu u koju nišaniš, obično sa kratkim prelazom kao autofokus kamere. U demou možeš da klikneš bilo šta da ga izoštriš.

## Uticaj na performanse

Gausova verzija je jeftina: nekoliko malih prolaza u pola rezolucije, oko 13 čitanja teksture po pikselu u demou. Bokeh je mnogo skuplji, jer svaki piksel čita desetine ili stotine uzoraka. Zato ga igre (i demo) obično rade u pola rezolucije, što cenu smanji na četvrtinu, a mnoge preskaču piksele koji su već oštri. U demou bokeh i dalje košta oko četiri puta više od Gausovog zamućenja.

Cena raste i sa veličinom zamućenja: šira blenda znači veće krugove, kojima treba više uzoraka da bi izgledali glatko. U tipičnoj igri dubinska oštrina košta nekoliko procenata frejmova, više u animacijama sa jakim bokehom.

## Kada ga koristiti

- **Ostavi ga uključenog za animacije i foto režime.** Tu najviše doprinosi, a ne košta ništa bitno.
- **Isključi ga u takmičarskim igrama** ako zamućuje pozadinu tokom igranja: mutnog protivnika u daljini je teže primetiti.
- **Isključi ga ako ti slika izgleda previše meko**, ili ako igra zamućuje stvari koje želiš da vidiš. Mnogi igrači to rade.
- **Za koji frejm više**, Low je dobar kompromis: zamućenje je mekše, ali mnogo jeftinije od High.
