## Šta je to

Bez ograničenja grafička kartica pravi frejmove najbrže što može. Čim završi jedan, počinje sledeći, čak i ako tvoj monitor većinu njih nikad neće prikazati. Kartica tada stalno radi punom snagom, greje se, a ventilatori postaju glasni.

**Ograničenje FPS-a** (frame rate limit, FPS cap) određuje koliko najviše frejmova u sekundi igra sme da napravi. Ako je frejm gotov ranije, kartica se odmara dok ne dođe vreme za sledeći.

Zvuči čudno da tražiš manje frejmova, ali igra sa limitom često deluje **bolje**. Stabilnih 60 FPS može da deluje glatkije od broja koji stalno skače između 60 i 110.

## Kako radi

Igra podeli jednu sekundu sa limitom i tako dobije koliko frejm treba da traje:

| Limit   | Vreme po frejmu |
| ------- | --------------- |
| 30 FPS  | 33,3 ms         |
| 60 FPS  | 16,7 ms         |
| 120 FPS | 8,3 ms          |
| 144 FPS | 6,9 ms          |
| 240 FPS | 4,2 ms          |

Ako je limit 60, a frejm je gotov posle 10 ms, igra čeka preostalih 6,7 ms. Ako frejmu treba 20 ms, nema šta da se čeka. Limit može samo da uspori igru, nikad da je ubrza, pa limit viši od onoga što tvoja kartica može ne menja ništa.

**Ravnomernost frejmova** (frame pacing). Glatkoća ne zavisi samo od toga koliko frejmova ima, već i od toga koliko ravnomerno stižu. Grafik u demou pokazuje koliko je trajao svaki frejm. Bez limita linija skače, jer je svaki prizor malo lakši ili teži za crtanje. Sa limitom koji kartica uvek može da drži linija je ravna.

**Najsporijih 1%** (1% low). Prosek sakriva kratka usporenja. Zato testovi prikazuju i FPS tokom najsporijih 1% frejmova. Što je taj broj bliži prosečnom FPS-u, igra je ravnomernija. Dobar limit približi ta dva broja.

**Gde se limit podešava:**

- **U igri.** Obično najbolji izbor, jer igra može da sačeka pre nego što pročita miš i tastaturu, pa kašnjenje ostaje malo.
- **U drajveru grafičke** ili u posebnom programu. Radi za skoro svaku igru, ali često doda malo više kašnjenja.

**Limit nije V-Sync.** V-Sync usklađuje frejmove sa osvežavanjem monitora. Limit samo meri vreme, pa sam po sebi ne uklanja kidanje slike.

**Demo** simulira grafičku karticu. Potrošnja i temperatura su izmišljeni, ali realni brojevi, a ne očitavanja sa tvog računara. Brojač FPS-a u uglu pripada veb-stranici, ne igri na monitoru. Vožnja traje 8 sekundi: prvo otvoreno polje, pa šuma koja traži skoro dvostruko više posla. Tvoj pravi monitor ne može da prikaže više od svog osvežavanja, pa na monitoru od 60 Hz nećeš videti razliku između 60 i 144.

## Uticaj na performanse

Sam limit ne košta ništa, a karticu oslobađa posla koji ionako ne bi video. Manje posla znači manju potrošnju, manje toplote i tiše ventilatore. Na laptopu i baterija traje duže.

Niži limit ipak ima cenu. Na 30 FPS svaka slika stoji na ekranu 33 ms, pa brzi pokreti izgledaju iseckano, a igra kasnije reaguje na tvoje komande.

Kad je kartica **100% zauzeta**, posao može da se nagomila ispred nje i kašnjenje raste. Limit malo ispod onoga što kartica može ostavlja joj prostora, pa igra može brže da reaguje iako je FPS niži.

## Kako ga podesiti

- **Kreni od monitora.** Nema mnogo smisla ići daleko iznad njegovog osvežavanja, osim u takmičarskim igrama.
- **Monitor sa G-Sync, FreeSync ili VRR podrškom:** stavi limit oko 3 do 5 FPS ispod osvežavanja, na primer 140 na monitoru od 144 Hz. Tako igra ne prelazi najveću brzinu koju monitor može da prati.
- **FPS koji mnogo skače:** pogledaj koliki je najniži FPS u zahtevnim delovima i stavi limit blizu njega.
- **Bez VRR-a izaberi broj kojim je osvežavanje deljivo:** 30 ili 60 na 60 Hz, 48 ili 72 na 144 Hz. Inače neki frejmovi ostaju na ekranu duže od drugih.
- **Laptop na bateriji:** limit od 30 do 60 FPS pravi veliku razliku u toploti i trajanju baterije.
- **Takmičarske pucačine:** visok limit ili bez njega. Više frejmova znači manje kašnjenje, čak i iznad osvežavanja monitora.
- **Meniji:** ako ventilatori postanu glasni u glavnom meniju, igra možda jednostavnu sliku crta stotinama puta u sekundi. Limit to rešava.
