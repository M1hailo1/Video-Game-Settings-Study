## Šta je to

Kada pogledaš veoma jako svetlo, kao uličnu lampu noću ili sunce koje se odbija od automobila, ono ne izgleda kao oštra tačka. Kao da sija, sa mekim oreolom koji se razliva u mrak oko njega. To se dešava zato što sočiva u kamerama i u tvojim očima nisu savršena: rasipaju malo svetlosti koja ih pogodi, a kod veoma jakog izvora i to malo je dovoljno da se vidi.

Ekran ne može da napravi svetlo koje zaista zaslepljuje. Njegova najsvetlija bela je ista za lampu, list papira i beli zid. **Bloom** imitira taj sjaj da bi rekao tvojim očima „ovo je mnogo svetlije od svega ostalog ovde”. Zbog njega neonski natpisi, magije, eksplozije i zalasci sunca izgledaju kao da sijaju.

Podešavanje se obično zove **Bloom**, ili samo uključeno/isključeno ili sa nivoima kao Low i High. Neke igre imaju i klizač **Bloom Intensity**, ili ga kriju u opštem podešavanju **Post-processing**.

## Kako radi

Bloom je **post-processing efekat**: radi na gotovoj slici, pošto je 3D scena već nacrtana. Zato je jednostavan i isti za svaki objekat u sceni.

Da bi znala šta je „previše svetlo”, igra prvo crta scenu u **HDR-u** (high dynamic range). Slika se čuva u teksturi sa većom preciznošću, koja može da drži vrednosti veće od 1, najsvetlije bele koju ekran može da prikaže. Osvetljen zid može da ispadne 0,5, sijalica u lampi 8, a sunce 50. Tek na samom kraju se slika sabije u ono što ekran može da prikaže (to se zove **tone mapping**), ali bloom koristi prave vrednosti pre toga.

1. **Izdvajanje svetlih delova.** Svaki piksel čija je osvetljenost ispod **praga** postaje crn. Ostaju samo izvori svetla i najsvetliji odsjaji. Prikaz „Samo sjaj” u demou pokazuje šta ostane posle sledećih koraka.
2. **Zamućivanje.** Svetli delovi se zamute. Pravo sočivo razliva svetlost veoma široko, pa jedno zamućenje nije dovoljno. Slika se smanji nekoliko puta, svaka kopija upola manja od prethodne, i svaka kopija se zamuti. Zamućivanje male kopije je jeftino, a kad se ponovo razvuče, pokriva veliku površinu.
3. **Spajanje.** Zamućene kopije se saberu. **Radijus** određuje koliku težinu dobijaju velike, veoma mutne kopije u odnosu na male, zbijene, pa određuje koliko daleko se sjaj širi.
4. **Dodavanje.** Sjaj se doda preko originalne slike, pomnožen **intenzitetom**.

**Prag** je najvažniji. Na 1 i više sijaju samo stvari koje su zaista svetlije od bele. Ispod 1 počinju da sijaju i obične osvetljene površine, pa cela slika dobija maglovit, sanjiv izgled, koji neke igre koriste namerno (a neke slučajno). Opcija 0,3 u demou to pokazuje.

## Cena performansi

Bloom je jeftin u poređenju sa većinom grafičkih podešavanja. Izdvajanje svetlih delova i koraci zamućivanja su jednostavni prolazi preko celog ekrana, a pošto zamućivanje radi na kopijama upola manje rezolucije i manjim, većina njih ima veoma malo piksela. U demou svi koraci blooma zajedno čine 13 dodatnih prolaza po frejmu, ali je samo prvi veličine čak pola ekrana.

I video memorije troši malo: nekoliko megabajta za zamućene kopije (demo pokazuje tačan broj za tvoj prozor). HDR slika koja mu treba je nešto što moderne igre ionako koriste za osvetljenje, pa isključivanje blooma ne štedi tu memoriju.

Bloom postaje skuplji samo na veoma visokim rezolucijama ili u naprednijim verzijama. Neke igre mnogo tačnije simuliraju pravo sočivo (velikim **convolution bloom-om**, koji koristi pravi oblik otvora blende kamere), što može da košta mnogo više. U tipičnoj igri ipak razlika između uključenog i isključenog blooma je najviše nekoliko procenata frejmova.

## Kada ga koristiti

- **Ostavi ga uključenog** na nivou za koji je igra pravljena. Umetnici osvetljavaju scene računajući na bloom, i bez njega jaka svetla mogu da izgledaju ravno i bledo.
- **Isključi ga ili smanji** ako ti sjaj smeta ili čini da slika izgleda isprano ili mutno. To je uglavnom stvar ukusa, ne performansi.
- **U takmičarskim igrama** mnogi igrači ga isključuju, jer jak sjaj od pucnjeva, eksplozija ili sunca može da sakrije protivnike koji stoje ispred njega.
- **Ne isključuj ga zbog frejmova**: dobitak je mali. Prvo smanji senke, rezoluciju ili efekte kao volumetrijska magla.
