## Šta je to

Ekran je mreža kvadratnih piksela, a svaki piksel može da prikaže samo jednu boju. Kada ivica nekog objekta ide ukoso preko te mreže, svaki piksel duž nje mora da izabere: da li pripada objektu ili pozadini? Rezultat su stepenice od oštrih skokova umesto čiste linije. Te stepenice se zovu **jaggies** (nazubljene ivice), a sama pojava **aliasing**.

Aliasing je još gori u pokretu. Kad se objekat ili kamera pomere, stepenice skaču sa piksela na piksel, pa ivice kao da gmižu, a tanki objekti (žice, ograde, trava, daleke ograde) trepere ili se raspadaju na crtice. U mnogim igrama ovo treperenje smeta više od samih stepenica.

**Anti-aliasing** (AA) je zajednički naziv za sve tehnike koje skrivaju te stepenice. Igre obično nude nekoliko njih, pod kratkim imenima kao što su FXAA, SMAA, MSAA ili TAA.

## Kako radi

Koren problema je u tome što se piksel proverava samo u **jednoj tački**, svom centru. Šta god pokriva tu tačku, određuje boju celog piksela. Sve metode anti-aliasinga ili proveravaju više tačaka po pikselu, ili pogađaju šta bi više tačaka pokazalo.

**Supersampling (SSAA)** je najjednostavniji i najbolji: cela slika se nacrta u većoj rezoluciji (na primer sa 4 puta više piksela) i onda se smanji uzimanjem proseka. Svaki piksel dobija nekoliko uzoraka, pa ivice postaju glatki prelazi. Ujedno je i najskuplji, pa danas uglavnom postoji kao render scale iznad 100% (pogledaj stranicu o rezoluciji).

**MSAA (Multisample AA)** je pametna prečica koju grafička kartica radi u hardveru. Proverava 2, 4 ili 8 tačaka po pikselu da bi saznala _koliki deo_ piksela trougao pokriva, ali osvetljenje i dalje računa samo jednom po pikselu. Zato dodatni posao radi samo na ivicama objekata. Slabe tačke: ne može da ugladi ivice koje dolaze iz teksture (kao ograda od žice u demou, koja je ravna slika sa isečenim rupama) i ne pomaže kod sjajnih odsjaja koji trepere. Takođe loše radi sa _deferred renderingom_, tehnikom koju koristi većina modernih igara, pa nestaje iz novih igara.

**FXAA (Fast Approximate AA)** radi na gotovoj slici. Traži mesta gde se osvetljenost naglo menja i zamućuje duž njih. Izuzetno je jeftin i radi na svemu, pa i na ogradi, ali ne razlikuje nazubljenu ivicu od sitnog detalja, pa omekša i tekst i teksture.

**SMAA (Subpixel Morphological AA)** takođe radi na gotovoj slici, ali je pametniji: prepoznaje oblike stepenica (oblike slova L, Z i U) i meša boje samo tamo gde je prava ivica. Daje čistiju sliku od FXAA sa manje zamućenja, uz nešto veću cenu.

**TAA (Temporal AA)** dodatne uzorke raspoređuje kroz **vreme**. Svakog frejma kamera se pomeri za mali deo piksela (to se zove _jitter_), pa svaki frejm proverava drugu tačku unutar svakog piksela. Novi frejm se meša sa prethodnim rezultatom, i posle nekoliko frejmova svaki piksel je uzeo prosek mnogo uzoraka, skoro kao kod supersamplinga, a skoro bez cene. Problem je pokret: kad se nešto pomeri, stari frejmovi ga pokazuju na drugom mestu. Igre koriste _vektore kretanja_ (koliko se svaki piksel pomerio) da bi pratile objekte i odbacuju stare boje koje se više ne uklapaju. Kad to ne uspe, javlja se **ghosting** (bledi tragovi iza objekata u pokretu) i generalno mekša slika. TAA u demou nema vektore kretanja, pa razmazuje vetrenjaču više nego što bi to igra uradila.

TAA je osnova modernih **upscalera** (DLSS, FSR, XeSS): oni koriste istu istoriju pomerenih frejmova da od manje slike naprave oštru. U mnogim novim igrama upscaler _jeste_ podešavanje za anti-aliasing. Oni će dobiti svoju stranicu.

## Cena u performansama

| Metoda      | Cena                    | Kvalitet                                         |
| ----------- | ----------------------- | ------------------------------------------------ |
| Isključeno  | nema                    | nazubljene ivice koje trepere                    |
| FXAA        | veoma niska             | glatke ivice, ali cela slika omekša              |
| SMAA        | niska                   | čiste ivice, malo zamućenja, ne pomaže u pokretu |
| TAA         | niska                   | veoma glatko i u pokretu; mekše, ghosting        |
| MSAA 2x-8x  | srednja do visoka       | oštre, čiste ivice objekata; ne vidi teksture    |
| SSAA / 200% | veoma visoka (4× posla) | najbolje, uglađuje sve                           |

Cena MSAA raste sa brojem uzoraka i sa rezolucijom ekrana, jer grafička kartica mora da čuva svaki uzorak: 8x znači osam puta više memorije za sliku. FXAA, SMAA i TAA koštaju otprilike isto na bilo kojoj rezoluciji, delić milisekunde na modernoj grafičkoj kartici. Prati vreme frejma u demou dok menjaš metode (sa isključenim uvećanjem piksela, da vidiš pravu cenu).

## Kada ga koristiti

- **Koristi TAA** (ili upscaler igre: DLSS, FSR ili XeSS) u većini modernih igara. Često su pravljene oko njega: kosa, rastinje i neki efekti osvetljenja su napravljeni tako da ih TAA ugladi, a bez njega izgledaju pokvareno. Ako je slika previše mekana, potraži klizač za **Sharpening** (izoštravanje).
- **Koristi MSAA 4x** u starijim ili jednostavnijim igrama (i u mnogim igrama vožnje i VR igrama) koje ga nude, ako tvoja grafička kartica može da ga podnese. To je najoštrija opcija.
- **Koristi SMAA** ako ti smetaju zamućenje i ghosting kod TAA, na primer u brzim takmičarskim pucačinama. **FXAA** je poslednje rešenje za slabiji hardver.
- **Isključi ga** samo na ekranima veoma visoke rezolucije (4K na malom monitoru), gde su pikseli toliko sitni da se stepenice teško vide, ili kad ti treba baš svaki frejm.
- **Ne kombinuj metode** bez razloga: FXAA preko TAA samo dodaje još zamućenja.
