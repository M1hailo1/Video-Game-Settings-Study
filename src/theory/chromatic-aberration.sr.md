## Šta je to

Pogledaj fotografiju snimljenu jeftinim objektivom i uvećaj neki ugao. Beli okvir prozora na tamnom zidu sa jedne strane ima tanku crvenu ivicu, a sa druge plavu. To je **hromatska aberacija**, na engleskom i **color fringing**. Za fotografe je to mana, i skupo plaćaju objektive koji je nemaju.

Igre rade suprotno: nacrtana slika nema sočivo, pa nema ni obojenih ivica, i igra ih namerno dodaje. Ideja je da smo videli toliko filmova i fotografija da zbog sitnih mana sočiva slika deluje „snimljeno”, a ne napravljeno na računaru. Najviše je koriste horor igre i igre sa prljavim ili naučnofantastičnim izgledom.

U meniju se obično zove **Chromatic Aberration** i može samo da se uključi ili isključi. Neke igre imaju klizač za jačinu, a neke je kriju u opcijama **Lens Effects** ili **Post-processing**, zajedno sa efektima kao što su vinjeta i filmsko zrno.

## Kako radi

Staklo prelama svetlost, i to plavu malo više nego crvenu. Tako i prizma pravi dugu. Zato obično sočivo ne može da izoštri sve boje na istom mestu: crvena slika ispadne za nijansu veća ili manja od plave. U centru se slike i dalje poklapaju. Što je dalje od centra, sve više se razilaze, pa su obojene ivice najveće u uglovima.

Igra kopira samo taj rezultat. Hromatska aberacija je **post-processing efekat**, jedan šejder koji radi na gotovoj slici:

1. Za svaki piksel izračuna pravac i udaljenost od centra ekrana.
2. **Crveni** deo boje pročita iz tačke malo dalje od centra, **zeleni** iz samog piksela, a **plavi** iz tačke malo bliže centru.
3. Ta tri dela spoji u jednu boju. Gde je sve okolo iste boje, ništa se ne menja. Na ivici crvena i plava dolaze sa njenih različitih strana, pa se pojavi obojen rub.

U demou pomeraj raste sa **kvadratom** udaljenosti, pa veći deo ekrana ostaje čist: na pola puta do ugla iznosi samo četvrtinu punog pomeraja. Brojevi ispod opcija ga pokazuju za uglove, centar i mesto pod lupom.

### Tri boje ili duga

Sa jednim čitanjem po boji, jak efekat se raspadne na tri vidljive kopije svake ivice. Prava svetlost nije sastavljena od tri boje, već od neprekidnog spektra, pa bolje verzije čitaju više puta duž iste linije (u demou 16) i svakom čitanju daju boju od crvene preko zelene do plave. Rezultat je gladak prelaz kao u dugi. Kada je efekat blag, razlika se jedva vidi.

### Ceo ekran odjednom

Opcija „Ceo ekran” pomera boje svuda podjednako. Nijedno obično sočivo to ne radi, ali je čest trik za posebne trenutke: kad te neko pogodi, kad je lik pijan ili otrovan, ili kad gledaš pokvaren monitor ili hologram. Sve se teže čita, pa i sama sredina ekrana, zato igre ovo koriste na trenutak, a ne stalno.

## Cena performansi

Skoro nikakva. Efekat je jedan prolaz preko ekrana sa 3 čitanja po pikselu, a i 16 čitanja je mali posao za svaku grafičku karticu iz poslednjih deset godina. Ne traži dodatnu video memoriju vrednu pomena, a mnogi endžini ga rade u istom prolazu sa vinjetom, filmskim zrnom i tone mappingom. Isključivanjem nećeš dobiti frejmove koje bi primetio.

Prava cena je **oštrina**. Boje jednog piksela dolaze sa različitih mesta, pa se sitni detalji blizu krajeva ekrana razmažu, a najviše stradaju tekst i tanke linije. To se lepo vidi pod lupom: bez efekta je ivica čist prelaz, a sa njim je razvučena preko nekoliko piksela. Tako se kvari i ono što plaćaš performansama, kao što su visoka rezolucija i dobar anti-aliasing.

## Kada ga koristiti

- **Isključi ga** ako hoćeš najoštriju sliku. To je jedno od prvih podešavanja koja mnogi igrači isključe, a gubiš samo filmski izgled.
- **U takmičarskim igrama** neka bude isključen. Protivnici se često prvo pojave blizu ivice ekrana, baš tamo gde efekat najviše muti.
- **U sporim igrama sa atmosferom** daj mu šansu. Kada je blag, doprinosi ugođaju, a umetnici su sliku planirali sa njim.
- **Isključi ga ako ti slika izgleda mutno**, a ne znaš zašto, ili ako te boli glava ili ti se umaraju oči. Uz motion blur, filmsko zrno i depth of field, jedan je od glavnih krivaca.
- **Ako postoji klizač**, dovoljna je mala vrednost. Kada obojene ivice primetiš dok igraš, efekat je prejak.
