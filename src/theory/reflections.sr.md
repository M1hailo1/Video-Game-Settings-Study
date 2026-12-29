## Šta je to

Sjajne površine pokazuju svet oko sebe: barice, staklo, uglačani podovi, automobili. U igri se to ne dešava samo od sebe. Grafička kartica crta svaki predmet posebno i dok crta baricu ne zna šta je iznad nje. Svaki odraz koji vidiš je zaseban proračun ili trik.

Podešavanje **refleksije** bira koji se trik koristi i koliko se rada u njega ulaže.

## Kako radi

Svetlost se od ogledala odbije pod istim uglom pod kojim je stigla. Igra zna gde su kamera i barica, pa lako izračuna iz kog pravca dolazi odraz. Teško je sledeće pitanje: **šta se nalazi u tom pravcu?** Metode se razlikuju po tome gde traže odgovor.

### Cubemap

**Cubemap** je slika okoline u svih šest pravaca, obično snimljena još dok se igra pravila. Barica samo pročita boju iz pravog smera. To ne košta skoro ništa.

Ima dve mane. Onoga što se kreće nema na slici, pa u demou nedostaje junak. A slika je snimljena sa jednog mesta, pa je odraz sa svakog drugog mesta malo pomeren. Pogledaj semafor u barici, pa uključi ray tracing.

### SSR

**SSR** (screen space reflections, odrazi u prostoru ekrana) koristi sliku koja je upravo nacrtana. Od barice se u malim **koracima** kreće duž odbijenog zraka i poredi njegov položaj sa dubinom slike. Kada se zrak nađe iza nečega, verovatno je to i pogodio, pa SSR odatle prepiše boju.

Tu je i sve što se kreće, i sve je tačno na svom mestu. Ali SSR zna samo za ono što je **na ekranu**:

- **Van kadra.** Pogledaj dole u baricu i junak izađe preko gornje ivice ekrana. I dalje visi tamo, ali SSR nema odakle da ga prepiše.
- **Zaklonjeno.** Kamera ne vidi zadnji deo taksija ni ono iza njega, pa ne vidi ni SSR.

Uključi „Prikaži šta SSR ne vidi“ i delovi koji nedostaju će biti obojeni. Igre ih popune iz cubemap-a i ublaže prelaz. Zato u mnogim igrama odrazi blede uz ivicu ekrana kada pomeraš kameru.

### Ray tracing

Ovde se zrak ne kreće kroz sliku, nego kroz **samu scenu**. Program traži prvi trougao koji zrak pogodi, pa na tom mestu izračuna svetlo, zajedno sa senkom. Svejedno je da li se to mesto vidi na ekranu.

Da ne bi proveravao svaki trougao, scena je razvrstana u kutije unutar kutija (**BVH**). Ako zrak promaši veliku kutiju, preskoči sve što je u njoj. RTX kartice i RX kartice od serije 6000 imaju poseban hardver za to. Demo isti posao radi u običnom šejderu, pa radi i na drugim karticama.

### Planarne refleksije

Starije igre su često crtale celu scenu još jednom, okrenutu naopako ispod poda. Rezultat je savršen, ali važi za samo jednu ravnu površinu i skoro udvostruči posao. I danas se koristi za ogledala u kupatilima.

### Hrapavost

Mirna voda je glatka, pa se svi zraci odbiju isto i slika je oštra. Na hrapavom asfaltu se zraci rasipaju, pa je odraz mutan. Što je predmet dalje od površine, to je mutniji. Povećaj hrapavost i uporedi junakovu glavu sa niti iznad njega.

## Puddlegate

Godine 2018, neposredno pre izlaska igre _Marvel's Spider-Man_, igrači su primetili da su u jednoj sceni barice manje nego u najavi od godinu dana ranije. Optužili su studio da je pogoršao grafiku, a rasprava je dobila ime „puddlegate“ (afera barica). Insomniac je odgovorio da je promenjena samo veličina barica, a ne kvalitet. Mesec dana posle izlaska dodali su u foto režim **nalepnice barica**, pa svako može da ih stavi koliko hoće.

## Cena performansi

- **Cubemap:** skoro besplatan.
- **SSR:** srednja. Zavisi od rezolucije, broja koraka i toga koliki je deo ekrana sjajan. Mnoge igre ga računaju na pola rezolucije.
- **Ray tracing:** visoka. Troši i više video memorije, jer kutije moraju da se čuvaju i osvežavaju za sve što se kreće.

Naša ulica je mala, pa sve metode mogu da rade brzo. U pravoj igri sa milionima trouglova razlika je mnogo veća.

## Kada ga koristiti

- **Za većinu igrača** je SSR na srednjem ili visokom najbolji odnos izgleda i brzine.
- **U mokrim gradovima i staklenim enterijerima** se odrazi primećuju, pa tu ray tracing ima smisla ako imaš frejmova na pretek.
- **U šumama i pustinjama** skoro da nema ničeg sjajnog. Smanji podešavanje i jedva ćeš videti razliku.
- **U takmičarskim igrama** ga stavi na nisko. Odraz retko pomaže, a košta frejmove.
- **Ako odrazi trepere ili nestaju dok okrećeš kameru,** to je uobičajena mana SSR-a, a ne kvar na kartici.
