## Šta je to

Monitor ne menja celu sliku odjednom. Iscrtava je red po red, odozgo nadole, tačno određen broj puta u sekundi: 60 puta na monitoru od 60 Hz, 144 puta na monitoru od 144 Hz. Grafička kartica radi svojim tempom i završava frejmove kad stigne.

Ako novi frejm stigne dok je monitor na pola slike, gornja polovina ekrana prikazuje stari frejm, a donja novi. Kad se kamera brzo pomera, te dve polovine se ne poklapaju i slika izgleda presečeno. To se zove **kidanje slike** (screen tearing).

**V-Sync** (vertikalna sinhronizacija) tera grafičku karticu da čeka: novi frejm sme da se prikaže tek kad monitor krene novu sliku od vrha. Kidanje nestaje, ali čekanje usporava odziv, a ponekad odnese i mnogo FPS-a.

## Kako radi

Grafička kartica u memoriji drži bar dve slike. Monitor čita **prednji bafer**, dok se sledeći frejm crta u **zadnji bafer**. Kad je frejm gotov, baferi zamene mesta. V-Sync određuje kada ta zamena sme da se desi.

- **Isključeno.** Baferi se menjaju čim je frejm gotov, gde god da se monitor tada nalazi. Svaki frejm se vidi što je ranije moguće, ali skoro svaka zamena ostavlja rez na slici.
- **Uključeno.** Zamena čeka kratku pauzu između dva osvežavanja (**vertical blank**). Svako osvežavanje prikazuje jedan ceo frejm.
- **Adaptivno.** Ponaša se kao Uključeno dok igra prati monitor. Kad frejm zakasni, prikazuje se odmah, sa rezom, umesto da čeka sledeće osvežavanje.

**Zašto FPS može da padne na pola.** Sa dva bafera grafička nema gde da crta dok gotov frejm čeka. Recimo da se monitor osvežava na svakih 16,7 ms, a frejm traje 18 ms. Za dlaku promaši svoje osvežavanje, čeka sledeće i prikaže se tek posle 33,3 ms. Igra koja bi mogla da radi na 55 FPS sada radi na 30. Podesi demo na 60 Hz i 55 FPS, pa menjaj između Uključeno i Adaptivno da to vidiš.

**Trostruko baferovanje** (triple buffering) dodaje treću sliku, pa grafička može da počne sledeći frejm dok gotov čeka. FPS više ne pada odmah na pola, ali neki frejmovi ostaju na ekranu duže od drugih, pa pokret može da deluje neravnomerno. Troši i malo više memorije. Demo koristi dva bafera.

**Promenljivo osvežavanje** (G-Sync, FreeSync, VRR) okreće stvar naopako: monitor čeka grafičku. Novo osvežavanje počinje kad je frejm gotov, pa nema kidanja i skoro da nema čekanja. Radi samo u opsegu koji monitor podržava, na primer od 48 do 144 Hz.

**Demo** sam crta kidanje, na simuliranom monitoru. Tvoj pravi pregledač je uvek usklađen sa tvojim pravim monitorom, pa pravo kidanje ne može da se prikaže na veb-stranici. U usporenom prikazu bela linija je mesto koje monitor upravo iscrtava, traka levo pokazuje iz kog frejma je koji deo slike, a crvene strelice desno obeležavaju rezove.

## Uticaj na performanse

Sam V-Sync skoro da ne traži dodatni rad, ali menja broj frejmova koje vidiš:

| Igra bi mogla da radi na | V-Sync isključen | V-Sync uključen, 60 Hz | Adaptivno, 60 Hz |
| ------------------------ | ---------------- | ---------------------- | ---------------- |
| 120 FPS                  | 120              | 60                     | 60               |
| 60 FPS                   | 60               | 60                     | 60               |
| 55 FPS                   | 55               | 30                     | 55               |
| 35 FPS                   | 35               | 30                     | 35               |

Dodaje i **kašnjenje unosa** (input lag): igra pročita miš na početku frejma, a gotov frejm onda čeka da se prikaže. Na 60 Hz to je obično do jednog osvežavanja (16,7 ms), a više u igrama koje unapred spremaju nekoliko frejmova. Što je monitor brži, čekanje je kraće. Sa druge strane, grafička se odmara dok čeka, pa troši manje struje, manje se greje i tiša je.

## Kako ga podesiti

- **Monitor sa G-Sync, FreeSync ili VRR podrškom:** prvo uključi to. Mnogi igrači uz to drže V-Sync uključen u drajveru i ograniče FPS na nekoliko frejmova ispod osvežavanja, da igra nikad ne izađe iz opsega monitora.
- **Sporije igre i igre sa pričom:** uključi ga ako ti je FPS stalno iznad osvežavanja. Slika je mirna, a kašnjenje se teško primećuje.
- **Takmičarske pucačine:** isključi ga. Mali rez na slici smeta manje od zakasnele reakcije.
- **FPS koji se vrti oko osvežavanja:** koristi Adaptivno ili smanji grafička podešavanja dok FPS ne ostane iznad njega.
- **FPS daleko ispod osvežavanja:** isključi ga ili ograniči igru na broj kojim je osvežavanje deljivo, na primer 30 FPS na 60 Hz.
- **144 Hz i više:** rezova i dalje ima, ali svaki traje kraće, pa ih mnogi igrači više ne primećuju.
