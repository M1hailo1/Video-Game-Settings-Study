## Šta je to

Skoro svaka površina u igri je ravan 3D oblik na koji je nalepljena slika, koja se zove **tekstura**. Tekstura je mreža sitnih obojenih kvadratića, isto kao što je ekran mreža piksela. Da bi se razlikovali, kvadratići teksture se zovu **tekseli**.

Tekseli i pikseli na ekranu se skoro nikad ne poklapaju. Izbliza, jedan teksel može da pokrije desetine piksela. Izdaleka, jedan piksel može da pokrije stotine teksela. **Filtriranje tekstura** odlučuje koju boju piksel dobija u oba slučaja. Najteži slučaj je površina koju gledaš pod **oštrim uglom**, kao put, pod ili zid koji se udaljava od tebe. Tu je tekstura mnogo više spljoštena u jednom pravcu nego u drugom.

Loše filtriranje se vidi kao kockaste teksture izbliza, svetlucavi šum u daljini, ili put koji se nekoliko metara ispred tebe pretvara u mutnu mrlju. Podešavanje se obično zove **Texture Filtering** ili **Anisotropic Filtering (AF)**, sa opcijama kao što su Bilinear, Trilinear, 2x, 4x, 8x i 16x.

## Kako radi

**Point (nearest) filtriranje** je najjednostavnija metoda: svaki piksel uzima boju jednog teksela koji je najbliži njegovom centru. Izbliza to pravi velike kocke oštrih ivica. U daljini, gde jedan piksel pokriva mnogo teksela, bira jedan od njih skoro nasumično. Dok se krećeš, svakog frejma pobeđuje drugi teksel, pa sitni šabloni trepere i gmižu. To je aliasing tekstura, isti problem koji anti-aliasing rešava za ivice.

**Mipmape** rešavaju problem daljine. Pre nego što igra počne, svaka tekstura dobija niz manjih kopija, svaka upola šira i upola viša od prethodne (1024, 512, 256 i tako sve do 1×1 teksel). Svaka kopija je prosek veće. Za svaki piksel, grafička kartica bira kopiju čiji su tekseli otprilike veličine piksela, pa jedan uzorak već sadrži prosek svega što piksel pokriva. Ceo niz zauzima samo trećinu memorije više od same teksture.

**Bilinearno filtriranje** meša 4 teksela najbliža centru piksela, prema udaljenosti, pa teksture izbliza izgledaju glatko umesto kockasto. Ali čita iz **jedne** mipmape u isto vreme. Tamo gde grafička kartica pređe na sledeću, manju kopiju, na zemlji se vidi linija na kojoj tekstura odjednom postaje mutnija. Uključi „Boje mipmapa” u demou da vidiš te pruge.

**Trilinearno filtriranje** radi bilinearno mešanje u dve najbliže mipmape, a onda meša i ta dva rezultata. Oštre linije se pretvaraju u glatki prelaz. To košta 8 čitanja teksela umesto 4, što je na modernim grafičkim karticama skoro besplatno.

Obe metode imaju istu slabost. Mipmapa smanjuje teksturu podjednako u oba pravca, ali put pod oštrim uglom je spljošten uglavnom po dužini. Izdaleka, jedan piksel može da pokrije 1 teksel poprečno i 16 teksela duž puta. Da ne bi treperilo, grafička mora da izabere mipmapu prema **dužoj** strani, pa se tekstura zamuti i poprečno, gde nije morala. Zato se daleki put pretvara u mrlju.

**Anizotropno filtriranje** (AF) to popravlja. „Anizotropno” znači „nije isto u svim pravcima”. Umesto jednog mutnog uzorka, grafička kartica uzima nekoliko oštrijih uzoraka raspoređenih u pravcu u kom se površina izdužuje od tebe. **2x, 4x, 8x i 16x** je najveći broj uzoraka po pikselu, odnosno koliko jako spljoštena površina može da bude, a da i dalje izgleda oštro. Grafička uzima samo onoliko uzoraka koliko je pikselu potrebno: zid okrenut ka tebi dobija samo jedan, daleki deo puta dobija svih 16. U prikazu boja u demou, AF zadržava najoštriji (crveni) nivo mipmape mnogo dalje.

## Cena performansi

| Filter    | Čitanja teksela po pikselu | Izgled                                          |
| --------- | -------------------------- | ----------------------------------------------- |
| Point     | 1                          | kockasto izbliza, treperav šum u daljini        |
| Bilinear  | 4                          | glatko, ali vidljive pruge gde se menja mipmapa |
| Trilinear | 8                          | glatko, bez pruga, daleka zemlja je mutna       |
| AF 2x-16x | do 8 × 16 = 128            | oštro i pod oštrim uglom                        |

Ovi brojevi deluju strašno, ali jedinice za teksture su među najbržim delovima grafičke kartice, a većini piksela na ekranu treba mnogo manje od najvećeg broja uzoraka. Na bilo kojoj grafičkoj kartici iz poslednjih desetak i više godina, razlika između trilinearnog i 16x AF je obično 1-2% frejmova, ili nikakva. Prati vreme frejma u demou dok menjaš filtere. Za razliku od **kvaliteta** tekstura, filtriranje ne traži ni dodatnu video memoriju.

Glavni izuzetak su integrisane grafičke i ručni PC uređaji koji dele sporu memoriju sa procesorom. Tamo AF može da odnese nekoliko frejmova. Čak i tada, 4x donosi najveći deo koristi.

## Kada ga koristiti

- **Stavi 16x** i zaboravi na njega. To je najjeftinije veliko poboljšanje u skoro svakoj igri, posebno u igrama vožnje, otvorenim svetovima i svemu sa dugim putevima, podovima ili terenom.
- **Na slabom ili ručnom hardveru** koristi **4x ili 8x** pre nego što smanjiš bilo šta drugo. Spusti na trilinearno samo ako ti baš svaki frejm znači.
- **Nikad ne koristi point filtriranje**, osim ako je igra pixel art koja namerno izgleda kockasto.
- **Ako podešavanje u igri izgleda loše** (neke igre i dalje izlaze sa niskim AF), možeš da nametneš 16x u kontrolnom panelu za NVIDIA, AMD ili Intel grafiku. Radi u većini DirectX 11 i starijih igara, ali ga DirectX 12 i Vulkan igre često ignorišu.
