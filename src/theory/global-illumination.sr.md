## Šta je to

U stvarnosti svetlost ne stane kada udari u zid. Deo upije zid, a ostatak se odbije, pa osvetli pod, plafon i sve oko sebe. Zato možeš da vidiš sobu i kada sunce obasjava samo jedan ugao.

Odbijena svetlost nosi i **boju** površine od koje je krenula. Stavi beli papir pored crvenog zida i papir će pocrveneti. U demou to radi bista pored zida.

**Globalno osvetljenje** (GI, global illumination) je zajednički naziv za tehnike koje računaju to odbijeno svetlo.

## Kako radi

Igra lako izračuna **direktno svetlo**: proveri da li između tačke i sunca nešto stoji. **Odbijeno svetlo** je mnogo teže, jer u svaku tačku stiže iz svih pravaca, a svaka površina odakle stiže i sama je osvetljena nečim drugim.

### Bez globalnog osvetljenja

Starije igre su senkama dodavale istu sivu svetlost svuda, takozvani **ambijent**. Bez nje bi sve van sunca bilo potpuno crno. Slika tada izgleda ravno: ugao ispod stola i sredina sobe su podjednako svetli. Izaberi „Isključeno“ i zatvori otvor na plafonu. Sunca više nema, a senke su jednako svetle kao pre.

### Zapečeno svetlo

Ako se zgrade i sunce ne pomeraju, odbijeno svetlo može da se izračuna jednom, još dok se igra pravi. Rezultat se čuva u **mapi svetla** (lightmap), slici koja se lepi preko površina kao tekstura. Pečenje velikog nivoa ume da traje satima, ali igra posle samo čita gotovu sliku.

Mana je očigledna: slika se ne menja. Izaberi „Zapečeno“, pa promeni boju zida ili zatvori otvor. Svetlo koje se ranije odbilo ostaje u sceni, iako njegovog izvora više nema.

### Sonde

**Sonde** (light probes) su tačke raspoređene po prostoru. Svaka pamti koliko svetla do nje stiže i sa koje strane. Površina između njih uzme prosek nekoliko najbližih.

U demou svaka sonda u svakom frejmu pošalje 32 zraka, pa prati sve promene. Pošto su skoro dva metra jedna od druge, ne vide sitnice: nestaje meka senka ispod kamenja i džakova. Ponekad svetlo i „procuri“ kroz tanak zid, jer je najbliža sonda sa njegove druge strane.

Igre sondama često osvetljavaju i likove u nivou sa zapečenim svetlom, jer se mapa svetla ne može unapred izračunati za nešto što se kreće.

### Ray tracing

Ovde se svetlo traži za **svaki piksel**. Iz tačke koju vidiš kreće zrak u nasumičnom pravcu, a kada nešto pogodi, pročita koliko je to mesto osvetljeno. Jedan zrak daje veoma zrnastu sliku, pa se rezultat uprosečuje sa prethodnim frejmovima i susednim pikselima.

Zato svetlu treba trenutak da se smiri kada nešto promeniš. Ta mala zadrška postoji i u pravim igrama.

### Broj odbijanja

Svetlost može da se odbije više puta. Prvo odbijanje menja sliku najviše. Svako sledeće donosi manje, jer površine svaki put upiju deo svetlosti. Prebaci sa 1 na 4 i gledaj plafon i udaljene uglove.

Demo, kao i mnoge igre, štedi tako što osvetljenost površina čuva između frejmova. Zrak koji pogodi zid pročita sačuvanu vrednost, umesto da nastavi da se odbija.

## Kako se zove u igrama

- **Lumen** je sistem iz Unreal Engine-a 5. Kombinuje zrake sa sačuvanim svetlom površina i može da koristi i hardver za ray tracing.
- **RTXGI** je NVIDIA-in sistem čija je osnovna metoda mreža sondi koje se osvežavaju zracima.
- **SSGI** koristi samo ono što je na ekranu. Brz je, ali svetlo nestane kada njegov izvor izađe iz kadra, slično kao kod SSR refleksija.
- **Ray Traced Global Illumination** je najčešći naziv u meniju. _Metro Exodus_ ga je imao već 2019, a verzija _Enhanced Edition_ iz 2021. radi samo na karticama sa podrškom za ray tracing. Zato je naš demo u metrou.

Mnoge igre nemaju posebno podešavanje. GI tada bude deo kvaliteta osvetljenja, senki ili ray tracinga.

## Cena performansi

- **Zapečeno svetlo:** skoro besplatno za grafičku karticu. Mape svetla zauzimaju memoriju i prostor na disku.
- **Sonde:** srednja. Zavisi od broja sondi i zraka, a ne od rezolucije ekrana.
- **Ray tracing:** visoka i raste sa rezolucijom. Često je među najskupljim podešavanjima u igri.

Naša stanica je mala, pa razlika u brzini ovde može da bude neprimetna. U igri sa otvorenim svetom je velika.

## Kada ga koristiti

- **U igrama za jednog igrača** se GI isplati više od većine drugih podešavanja, jer menja celu sliku, a ne samo sitne detalje.
- **Ako nemaš dovoljno frejmova,** prvo spusti GI za jedan nivo. Razlika između najvišeg i srednjeg je često mala, a dobitak veliki.
- **Uz ray tracing** uključi i apskejling, jer se sa manjom rezolucijom smanjuje i broj zraka.
- **U takmičarskim igrama** izaberi najniži nivo. Proveri samo da li su senke tada svetlije ili tamnije, jer to može da utiče na vidljivost protivnika.
- **Ako svetlo kasni ili treperi** posle naglih promena, to je posledica uprosečavanja, a ne kvar. Viši nivo to obično ublaži.
