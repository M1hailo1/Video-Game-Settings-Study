## Šta je to

Igre vole da govore bojama: tvoj tim je zelen, protivnik crven, zeleni krug te leči, a crveni te povređuje. **Daltonisti** neke od tih boja vide skoro isto, pa se poruka izgubi.

**Režim za daltoniste** menja sliku tako da se bitne boje ponovo lako razlikuju. Zavisno od igre, to je filter preko celog ekrana, drugačiji skup boja za timove i predmete ili dodatni oblici i ikonice.

Ovo nije redak problem. Neki oblik daltonizma ima otprilike **svaki dvanaesti muškarac i svaka dvestota žena** poreklom iz severne Evrope, dok je u većini drugih populacija udeo manji. U meču sa deset igrača lako se desi da bar jedan vidi boje drugačije. Samo retki vide isključivo crno-belo. Većina vidi mnogo boja, samo manje nego drugi.

## Kako radi

Oko vidi boje pomoću tri vrste ćelija koje se zovu **čepići**. Svaka vrsta je najosetljivija na drugi deo svetlosti, otprilike na crveni, zeleni i plavi, a mozak poredi njihove signale. Ako jedna vrsta nedostaje, gubi se deo tog poređenja, pa boje koje se razlikuju samo u tom delu izgledaju isto.

| Vrsta         | Pogođeni čepići | Šta se meša                                      | Koliko je česta  |
| ------------- | --------------- | ------------------------------------------------ | ---------------- |
| Protanopija   | Crveni          | Crvena, zelena i braon; crvena deluje i tamnije  | Oko 1% muškaraca |
| Deuteranopija | Zeleni          | Crvena, zelena i narandžasta; plava i ljubičasta | Oko 1% muškaraca |
| Tritanopija   | Plavi           | Plava i zelena; žuta i roze                      | Veoma retka      |

Nazivi koji se završavaju na **-anopija** znače da čepići nedostaju. Nazivi na **-anomalija** znače da rade, ali im je osetljivost pomerena. Taj blaži oblik je mnogo češći: samo deuteranomaliju ima oko 5% muškaraca. Klizač za jačinu u demou pokriva sve između.

Igre pomažu na tri načina, a u demou možeš da probaš svaki:

- **Filter preko cele slike.** Igra izračuna koji deo svake boje igrač ne vidi i prebaci ga u boje koje vidi. Na primer, crvena koja bi se izgubila dobije malo plave. To se brzo dodaje i u gotovu igru, ali menja i nebo, travu i boju kože. Pošto broj boja nije neograničen, popravljanje jednog para može da pokvari drugi.
- **Nove boje za ono što je bitno.** Igra menja samo boje koje nešto znače. Najčešći izbor su plava i narandžasta, jer se razlikuju kod obe vrste crveno-zelenog daltonizma. Najbolje igre ti daju da svaku boju izabereš sam.
- **Oblici, ikonice i tekst.** Krst iznad protivnika, plus u zoni za lečenje, zvezdice za retke predmete. Značenje više uopšte ne zavisi od boje, pa radi za svaki vid, ali i na lošem ekranu ili na jakom suncu.

Evo koliko se u demou razlikuju saigrač i protivnik. Ispod 10 su te dve boje skoro iste:

| Oči           | Bez pomoći | Filter | Nove boje |
| ------------- | ---------- | ------ | --------- |
| Protanopija   | 20         | 20     | 32        |
| Deuteranopija | 6          | 13     | 40        |
| Tritanopija   | 34         | 27     | 38        |

Kod deuteranopije filter pomaže, ali nove boje pomažu mnogo više. Kod tritanopije crvena i zelena nikad nisu ni bile problem, pa ih filter čak malo približi. Njegov posao je drugi par: zeleni i plavi predmet, kod kojih razlika poraste sa 13 na 19.

**Bitna je i svetlina.** Dve boje različite svetline mogu da se razlikuju i kad im nijansa izgleda isto. Zato nove boje u demou kombinuju svetle i tamne tonove. To je i dobra provera za svaki dizajn: ako je jasan i u crno-beloj slici, biće jasan svima.

**Demo je približan.** Koristi poznat model daltonizma (Machado, Oliveira i Fernandes, 2009). Oči se razlikuju od čoveka do čoveka, a razlikuju se i ekrani. Demo pokazuje kako problem izgleda, ali nije medicinski test.

## Uticaj na performanse

Nema ga, bar ne toliko da primetiš. Filter je jedan kratak račun po pikselu na samom kraju frejma. Nove boje i ikonice ne koštaju ništa, jer igra crta iste stvari, samo u drugoj boji ili obliku.

## Kada ga koristiti

- **Ako si daltonista,** kreni od režima za svoju vrstu. Ako ne znaš koja je, probaj sve na mestu gde vidiš oba tima i zadrži onaj u kom se najviše razlikuju.
- **Ako igra nudi izbor boja,** koristi to umesto filtera. Izaberi jednu svetlu i jednu tamnu boju koje razlikuješ na prvi pogled.
- **Uključi oblike, ikonice i obrise protivnika** kad god postoje. Pomažu bez obzira na vrstu daltonizma.
- **Ako filter ima klizač za jačinu,** kreni od manje vrednosti. Prejak filter učini celu sliku čudnom, a ne pomaže više.
- **Ako igra nema takav režim,** Windows ima svoje filtere boja: Podešavanja → Pristupačnost → Filteri boja. Oni menjaju sve na ekranu, ali ih neke igre u ekskluzivnom režimu celog ekrana mogu zanemariti.
- **I uz običan vid** druga boja protivnika može da pomogne. Mnogi igrači je prebace na žutu ili ljubičastu samo zato što se bolje ističe na mapi.
