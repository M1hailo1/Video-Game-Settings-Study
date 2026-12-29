## Šta je to

Pogledaj ugao sobe ili prostor ispod ormana. Tu je malo tamnije, čak i kada nijedna lampa ne baca senku. Svetlost stiže sa svih strana, odbija se od zidova, poda i plafona, ali u uska mesta je uđe manje.

**Ambijentalna okluzija** (ambient occlusion, skraćeno AO) dodaje to zatamnjenje u igre: u uglove, pregibe i na mesta gde se predmeti dodiruju. Bez nje nameštaj izgleda kao da lebdi malo iznad poda.

To nije isto što i **senke**. Senka ima jasan uzrok, na primer sunce ili lampu, i svoj oblik. Ambijentalna okluzija je meka, nema pravac i postoji i kada je napolju oblačno.

## Kako radi

Računanje kako se svetlost zaista odbija po sobi je veoma sporo. Zato igre obično uzmu jedan broj za svu tu svetlost i rasporede je jednako po svemu. To se zove **ambijentalno svetlo** i zbog njega uglovi izgledaju ravno. AO zatim proceni koliko je svaka tačka zaklonjena i oduzme joj deo tog svetla.

Većina igara to radi u **prostoru ekrana** (screen space): koriste samo sliku koja je već nacrtana. Grafička kartica za svaki piksel zna **dubinu**, to jest koliko je daleko od kamere. Iz dubine susednih piksela može da zaključi da li se oko te tačke nešto uzdiže i zaklanja svetlo.

### Metode

- **SSAO** (screen space ambient occlusion) je postao poznat sa igrom _Crysis_ iz 2007. Uzme nasumične tačke oko svakog piksela i prebroji koliko ih je iza nečega. Jednostavan je, ali lako ostavi tamne oreole oko predmeta, čak i na zidu koji je daleko iza njih.
- **HBAO** (horizon-based) od svakog piksela kreće u nekoliko pravaca i traži **horizont**: koliko se strmo okolina uzdiže. Što je horizont viši, ulazi manje svetla. NVIDIA-in **HBAO+** je brža i poboljšana verzija.
- **GTAO** (ground truth) nađe horizont sa obe strane, pa tačno izračuna koliko svetla staje između. Ime je dobio po tome što pokušava da pogodi tačan rezultat, onaj koji se sporo računa zracima. Koriste ga mnoge novije igre.

Postoji i AO sa **ray tracingom** (RTAO), koji kroz scenu šalje prave zrake. On vidi i predmete kojih nema na slici, ali je mnogo skuplji.

### Šum i zamućenje

Za savršen rezultat bi svaki piksel morao da pročita dubinu stotine puta. Igre to urade otprilike 8 do 32 puta, za svaki piksel u malo drugačijem pravcu. Zato je sirova slika puna zrna. Ona se zatim **zamuti**, ali samo između piksela na istoj površini, da ivice ostanu oštre. Uključi u demou „Samo okluzija“, pa isključi zamućenje i videćeš šta se krije ispod.

### Poluprečnik i jačina

**Poluprečnik** određuje do koje daljine se prepreke računaju. Mali zatamni samo tanke pregibe, a veliki pola sobe. Ako je i **jačina** prevelika, sve izgleda prljavo, kao da je neko prešao ugljenom preko slike. Starije igre su često preterivale sa tim.

### Šta ne može da vidi

Metoda u prostoru ekrana zna samo za ono što je na slici. Kada predmet izađe preko ivice ekrana, sa njim nestane i zatamnjenje. Isto važi za sve što je sakriveno iza nečeg drugog. Pomeri kameru tako da kutija bude napola van slike i gledaj pod pored nje.

U boljim igrama, kao i u našem demou, AO smanjuje samo ambijentalno svetlo. Pogledaj mrlju sunca na podu: ostaje jednako svetla. Neke igre jednostavno zatamne celu gotovu sliku, pa i mesta na suncu dobiju prljave ivice.

## Cena performansi

Niska do srednja. Cena zavisi od broja piksela i čitanja dubine, a ne od toga koliko je scena složena, pa raste sa rezolucijom. Na 4K ima četiri puta više piksela nego na 1080p.

Zato je mnoge igre računaju na **pola rezolucije**, što je četiri puta manje piksela, pa je razvuku. Razlika se vidi uglavnom na tankim predmetima. Video memorije troši malo, samo nekoliko slika veličine ekrana. AO sa ray tracingom je mnogo skuplji.

## Kada ga koristiti

- **Ostavi ga uključenog.** Za cenu koju ima, mnogo doprinosi tome da scena izgleda stvarno.
- **Ako možeš da biraš metodu**, GTAO ili HBAO+ su obično bolji od običnog SSAO-a.
- **Ako ti fali frejmova**, prvo mu smanji kvalitet. Isključi ga tek na kraju, posle senki, refleksija i volumetrijske magle.
- **U takmičarskim igrama** ga mnogi isključuju, zbog nekoliko frejmova više i da bolje vide u mračne uglove.
- **Ako vidiš tamne oreole** oko likova ili trave, probaj drugu metodu. Ako je igra ne nudi, niži nivo ponekad izgleda čistije.
- **Uz globalno osvetljenje sa ray tracingom** često ne radi ništa ili ne može ni da se izabere, jer ono već izračuna mrak u uglovima.
