## Šta je to

**Upscaling** znači da igra nacrta sliku manju od tvog ekrana, pa je onda uveća. Manje piksela znači manje posla za grafičku karticu i više FPS-a. Sva veština je u uvećavanju: umesto da samo razvuku sliku, moderni upscaleri **rekonstruišu** detalje koji nedostaju.

U meniju ćeš ga najčešće naći pod imenom tehnologije: **DLSS** (NVIDIA), **FSR** (AMD) ili **XeSS** (Intel). Umesto rezolucije biraš nivo kvaliteta:

| Nivo              | Udeo širine i visine | Udeo piksela | Crta se za 1440p ekran | Crta se za 4K ekran |
| ----------------- | -------------------- | ------------ | ---------------------- | ------------------- |
| Kvalitet          | 67%                  | 44%          | 1707 × 960             | 2560 × 1440         |
| Balans            | 59%                  | 35%          | 1506 × 847             | 2259 × 1271         |
| Performanse       | 50%                  | 25%          | 1280 × 720             | 1920 × 1080         |
| Ultra performanse | 33%                  | 11%          | 853 × 480              | 1280 × 720          |

Brojevi se malo razlikuju od tehnologije do tehnologije. Tekst i interfejs se obično crtaju u punoj rezoluciji, preko gotove slike, pa ostaju oštri.

## Kako radi

### Jedan frejm: FSR 1

Najjednostavnija pametna metoda gleda samo trenutni frejm. Za svaki novi piksel nađe u kom smeru ide ivica koja tuda prolazi, pa uzme prosek susednih piksela **duž** te ivice, a ne popreko. Zato su kose linije glađe nego kod razvučene slike. Na kraju sve izoštri.

Brza je i radi na svakoj kartici, ali ima granicu: ako je tanka žica upala između piksela i nije nacrtana, metoda ne može da zna da ona postoji. Pogledaj žbice panoramskog točka u demou.

### Mnogo frejmova: FSR 2, DLSS i XeSS

Odavde dolazi veliki skok u kvalitetu. Detalji koji nedostaju traže se u **prethodnim frejmovima**:

1. **Pomeranje kamere** (_jitter_). Kamera se svakog frejma pomeri za deo piksela. Ti to ne primetiš, ali svaki frejm uhvati malo drugačija mesta. Žica koja nije nacrtana u ovom frejmu biće u nekom od sledećih.
2. **Vektori kretanja.** Igra za svaki piksel kaže koliko se pomerio od prošlog frejma. Tako upscaler zna gde da u staroj slici potraži isti deo točka. U demou možeš da ih vidiš kao boje.
3. **Odbacivanje starih piksela.** Stara boja ponekad više ne važi: nešto se sklonilo i otkrilo ono iza sebe, ili se promenilo svetlo. Takvi pikseli moraju da se odbace, inače ostavljaju **duhove** (_ghosting_).
4. **Skupljanje.** Ono što ostane meša se sa novim frejmom. Posle desetak frejmova slika ima više detalja nego bilo koji od njih sam.

Treći korak je najteži. Ako upscaler odbaci premalo, pojave se tragovi. Ako odbaci previše, tanke linije trepere i slika se vraća na ono što je stvarno nacrtano. Okreni kameru brzo u demou i videćeš kako se slika na trenutak raspadne.

### Gde je tu veštačka inteligencija

FSR 2 i FSR 3 odlučuju šta da zadrže po ručno napisanim pravilima. DLSS, XeSS i FSR 4 tu odluku prepuštaju **neuronskoj mreži** koja je učila na ogromnom broju slika. Ona bolje pogađa šta treba odbaciti, pa ima manje tragova, a tanke linije su mirnije. Mreža ne izmišlja igru iz glave. Radi sa istim pikselima, vektorima kretanja i starim frejmovima.

Zato zavise od kartice:

- **DLSS** radi samo na NVIDIA RTX karticama.
- **FSR 1, 2 i 3** rade na skoro svakoj kartici. **FSR 4** zvanično traži novije Radeon kartice.
- **XeSS** radi na karticama svih proizvođača, ali na Intel Arc karticama koristi bolju verziju.

### DLAA i Native AA

Ista tehnologija može da radi i bez smanjivanja rezolucije. Tada ne donosi FPS, nego služi kao veoma dobar anti-aliasing. NVIDIA to zove **DLAA**, a kod FSR-a se zove **Native AA**.

### Nije isto što i generisanje frejmova

Upscaling dopunjava **piksele** unutar jednog frejma, a **generisanje frejmova** ubacuje cele nove frejmove između pravih. U meniju su često jedno pored drugog i dele ime (DLSS, FSR), ali to su dva odvojena podešavanja. Upscaling usput smanjuje i kašnjenje komandi, jer pravi frejmovi stižu brže. Generisanje frejmova to ne radi.

### O ovom demou

Opcija FSR 1 prati algoritam koji je AMD objavio. Vremenska opcija je **naša pojednostavljena verzija** sa ručno napisanim pravilima, dakle nije ni DLSS ni FSR 2, a oni izgledaju bolje, naročito u pokretu. Princip je isti.

Scena je mala i brze kartice je jedva osete. Zato postoji opcija **Zahtevna igra**, koja svakom nacrtanom pikselu doda posla. Količina se prilagodi tvojoj kartici, tako da puna slika traje oko 25 ms. Razlike između nivoa su posle toga stvarno izmerene.

## Cena u performansama

Upscaling i sam nešto košta: na novijoj kartici obično oko milisekunde ili manje, a na starijoj ili u 4K više. Ono što uštedi je obično mnogo veće.

- **Ako je grafička kartica usko grlo**, nivo Kvalitet često donese 30 do 50% više FPS-a, a Performanse još više. Dobitak je najveći uz ray tracing, gde je svaki piksel veoma skup.
- **Ako je procesor usko grlo**, nećeš dobiti skoro ništa. Procesor ima isto posla u svakoj rezoluciji.
- Nikad ne dobiješ onoliko koliko bi se reklo po udelu piksela, jer deo posla (senke, geometrija, sam upscaler) ne zavisi od rezolucije.

Memorije obično zauzme do nekoliko stotina megabajta, za stare frejmove i mrežu. S druge strane, manja slika nešto i oslobodi.

## Kada ga koristiti

- **Prvi izbor:** DLSS ako imaš RTX karticu, FSR 4 ako ga tvoj Radeon podržava, a inače najnovija verzija XeSS-a ili FSR-a koju igra nudi. FSR 1 ostavi za kraj.
- **Na 1080p ekranu** ostani na nivou Kvalitet. Performanse tu crtaju samo 960 × 540, a od toga nema dovoljno da se slika rekonstruiše.
- **Na 1440p ekranu** Kvalitet je siguran izbor, a Balans ako ti treba još.
- **Na 4K ekranu** i Performanse izgledaju dobro, jer se kreće od 1080p.
- **Ako već imaš dovoljno FPS-a**, probaj DLAA ili Native AA umesto običnog TAA.
- **Ako je slika mekana**, dodaj malo izoštravanja. Ako vidiš svetle obrise oko predmeta, previše je.
- **Ako vidiš tragove** iza stvari koje se kreću, idi jedan nivo gore ili probaj drugi upscaler.
- **U takmičarskim igrama** više FPS-a i manje kašnjenje znače, ali proveri da li se daleki protivnici i dalje jasno vide.
