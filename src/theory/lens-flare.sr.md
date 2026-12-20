## Šta je to

Usmeri kameru ka suncu i na slici se pojave stvari kojih zapravo nema: zraci oko sunca, bledi prsten i niz obojenih krugova preko slike. To je **odsjaj sočiva**, na engleskom **lens flare**. Objektiv je napravljen od više komada stakla, a od svake površine odbije se malo svetlosti. U običnim scenama to ne primećuješ, ali kod veoma jakog svetla i taj odbijeni deo postane vidljiv.

Tvoje oči ne vide te krugove kada pogledaš ka suncu. Ipak, videli smo ih u toliko filmova i fotografija da nam govore „ovo svetlo je stvarno jako”. Igre ih crtaju iz istog razloga kao i bloom: ekran ne može da te zaslepi, pa imitira ono što se desi kameri kada je zaslepljena.

U meniju se zove **Lens Flare** ili **Lens Flares**, obično samo uključeno ili isključeno. Ponekad je deo opcije **Lens Effects** ili **Post-processing**.

## Kako radi

Krugovi, koje na engleskom zovu **ghosts** (duhovi), uvek leže na pravoj liniji koja ide od svetla, kroz centar ekrana, na drugu stranu. Zato klize u suprotnom smeru kada okrećeš kameru. Igre ih crtaju na dva načina, a demo ima oba.

### Sličice

Ovo je stariji i još uvek najčešći način. Sličice se u igrama zovu **sprajtovi**:

1. Umetnik označi svetla koja treba da imaju odsjaj, kao što su sunce ili farovi, i pripremi male slike: sjaj, zrake, prsten, krugove.
2. Igra u svakom frejmu izračuna gde je svetlo na ekranu i poređa sličice duž linije kroz centar.
3. Sličice se **saberu** sa slikom, pa je samo posvetljuju i nikad ništa ne prekriju.
4. Igra mora da proveri da li se svetlo uopšte vidi. Demo poredi 24 tačke na površini svetla sa **dubinom** scene. Ako drvo zaklanja polovinu tačaka, odsjaj je upola slabiji. Bez te provere odsjaj bi se video i kroz zidove, što se u nekim starijim igrama stvarno dešavalo.

Umetnik ima punu kontrolu nad izgledom, ali svetlo koje niko nije označio nema odsjaj.

### Iz slike

Noviji način ne zna ništa o svetlima, već samo o gotovoj slici:

1. U manjoj kopiji slike zadrži samo piksele koji su svetliji od bele (kao bloom).
2. Tu kopiju nacrta više puta, okrenutu i uvećanu ili umanjenu oko centra ekrana, svaki put u drugoj boji. Svaka svetla tačka tako sama padne na pravu liniju.
3. Rezultat zamuti i doda na sliku.

Ništa ne mora da se označava, a ono što je zaklonjeno ne pravi odsjaj, jer ga nema na slici. Ali odsjaj dobije svaka svetla stvar, i kada to ne želiš, a svetlo koje je tik van ekrana nema ga uopšte.

### Klasičan i filmski

**Klasičan** stil imitira običan foto-objektiv. **Filmski** imitira **anamorfne** objektive, koji široku sliku sabiju na užu filmsku traku. Njihov odsjaj je duga horizontalna pruga, obično plava. Kada se pravi iz slike, svetli delovi se zamute samo ulevo i udesno, u nekoliko koraka koji dosežu sve dalje.

## Cena performansi

Veoma mala. Demo crta najviše 33 male sličice za tri svetla, ili 5 do 6 dodatnih prolaza, od kojih četiri ili pet na četvrtini širine i visine ekrana. Na običnoj grafičkoj kartici razliku je teško izmeriti.

Može da se oseti samo u scenama sa desetinama označenih svetala, kada se mnogo velikih providnih sličica preklapa, ili u retkim igrama koje simuliraju put svetlosti kroz pravi objektiv.

## Kada ga koristiti

- **U sporim, lepim igrama** ostavi ga uključenog ako voliš filmski izgled. Vožnja ka zalasku sunca sa njim deluje toplije i snažnije.
- **U takmičarskim igrama** ga isključi. Odsjaj prekriva deo slike baš kada gledaš ka svetlu, a odatle protivnici rado napadaju.
- **Isključi ga ako ti smeta** što gledaš očima lika, a vidiš efekte kamere. Mnogim igračima je to čudno, jer oči nemaju takvo sočivo.
- **Ne isključuj ga zbog performansi**, praktično ništa ne dobijaš.
- **Ako su jaka svetla i bez njega prejaka**, proveri i bloom, koji je često posebno podešavanje.
