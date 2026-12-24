## Šta je to

**Tekstura** je slika obmotana oko 3D predmeta: šare drveta na stolu, cigle u zidu, etiketa na konzervi. **Kvalitet tekstura** određuje koliko su te slike velike. Tačke od kojih se sastoje zovu se **tekseli**, da se ne bi mešale sa pikselima na ekranu.

U mnogim igrama svaki niži nivo prepolovi širinu i visinu, pa tekstura ima četiri puta manje teksela. Tako radi i demo:

| Nivo    | Najveća tekstura | Broj teksela | Kompresovana veličina u memoriji |
| ------- | ---------------- | ------------ | -------------------------------- |
| Nisko   | 256 × 256        | 65 hiljada   | 43 KB                            |
| Srednje | 512 × 512        | 262 hiljade  | 171 KB                           |
| Visoko  | 1024 × 1024      | 1 milion     | 683 KB                           |
| Ultra   | 2048 × 2048      | 4,2 miliona  | 2,7 MB                           |

Velike igre često idu do 4096 × 4096, a jednoj površini obično treba više tekstura: jedna za boju, jedna za sitne neravnine i jedna za to koliko sija. Kad ima na hiljade površina, skupe se gigabajti.

## Kako radi

### Zašto skoro ne utiče na FPS

Svaka tekstura se čuva zajedno sa svojim **mipmapama**, nizom manjih kopija od kojih je svaka upola manja od prethodne. Za svaki piksel grafička kartica bira kopiju čiji su tekseli otprilike veliki kao taj piksel. Iz nje pročita samo nekoliko teksela, bez obzira na to kolika je cela tekstura.

Zato je snižavanje tako jednostavno: igra prosto **ne učita najveće kopije**. Posao po pikselu ostaje skoro isti, menja se samo memorija.

### Kada se razlika vidi

Više teksela pomaže samo ako ekran ima dovoljno piksela da ih prikaže. Ako je sanduk na tvom ekranu širok 300 piksela, tekstura široka 2048 teksela ne može da izgleda bolje od one sa 512. Kad mu priđeš i on ispuni ceo ekran, može.

Uključi **Gustinu teksela** u demou:

- **Crveno:** premalo teksela, jedan se razvlači preko više piksela i površina izgleda mutno.
- **Zeleno:** otprilike jedan teksel po pikselu ili malo više, pa je tekstura oštra koliko može da bude.
- **Plavo:** najveća kopija se uopšte ne koristi. Zauzima memoriju, a ne vidiš je.

Zato veće teksture imaju više smisla na 4K nego na 1080p.

### Kompresija

Bez kompresije svaki teksel zauzima 4 bajta. Igre koriste formate koje grafička kartica čita direktno, bez raspakivanja cele teksture. Demo koristi **BC1**: svaki blok od 4 × 4 teksela čuva samo dve boje, a za svaki teksel još i izbor između te dve i dva prelaza između njih. To je 8 bajtova umesto 64, odnosno **8 puta manje**.

Cena su male greške u boji, najvidljivije oko tankih šarenih slova. Novije igre uglavnom koriste **BC7**, koji izgleda bolje, ali zauzima duplo više memorije od BC1 (4 puta manje nego bez kompresije).

### Kad ponestane memorije

Grafička kartica ima svoju brzu memoriju (**VRAM**), a teksture je dele sa svim ostalim: 3D modelima, senkama i samom slikom. Kad se napuni, ostatak ide u običnu memoriju računara, do koje kartica stiže mnogo sporijom vezom. Igre to rešavaju na dva načina:

- **Seckanje.** Igra čeka da se potrebna tekstura kopira i slika na trenutak stane. Ako fali mnogo memorije, broj frejmova je nizak sve vreme.
- **Striming.** Igra odmah prikaže malu kopiju, a izoštri je kad stigne veća. Slika ostaje tečna, ali su zidovi i natpisi mutni sekundu-dve. Ako memorije stvarno ima premalo, neki se nikad ne izoštre.

Probaj: izaberi Ultra i karticu od 4 GB, stavi kameru na „Kreće se” i menjaj ta dva načina.

## Cena performansi

Dok god sve staje, cena je **skoro nula**, obično procenat-dva. Kad ne staje, ovo odjednom postaje jedno od najskupljih podešavanja u meniju. Između ta dva nema skoro ničega.

Brojevi u traci ispod scene su primer, a ne merenja iz jedne igre. U tom primeru teksture po nivou zauzimaju duplo više memorije, a ne četiri puta više, zato što igre drže učitane samo one u blizini i nema svaka tekstura veću verziju. Okvirno, za novije velike igre:

| Video memorija | Odakle da kreneš                                   |
| -------------- | -------------------------------------------------- |
| 4 GB           | Nisko, ponekad Srednje                             |
| 6 GB           | Srednje                                            |
| 8 GB           | Visoko na 1080p, oprezno na 1440p                  |
| 12 GB i više   | Ultra u većini igara, Visoko uz mnogo ray tracinga |

Veće teksture zauzimaju i više mesta na disku i duže se učitavaju.

## Kada ga koristiti

- **Stavi najviši nivo koji staje u tvoju memoriju.** To je najveće poboljšanje koje možeš da dobiješ, a da te skoro ne košta FPS-a.
- **Pogledaj traku sa memorijom u meniju igre**, ako je ima, i ostavi oko 1 GB slobodno za Windows i druge programe.
- **Ako igra secka kad se okreneš ili uđeš u novu oblast**, ili teksture dugo ostaju mutne, spusti za jedan nivo. U mnogim igrama promena stvarno proradi tek kad ponovo pokreneš igru.
- **Ako je FPS nizak, ali stabilan**, niže teksture verovatno neće pomoći. Prvo probaj senke, ray tracing ili skaliranje rezolucije.
- **Ne zaboravi šta još troši memoriju.** Ray tracing, generisanje frejmova i viša rezolucija takođe traže VRAM, pa Ultra teksture mogu da prestanu da staju kad ih uključiš.
- **Kombinuj ga sa filtriranjem tekstura na 16x.** Bez njega i najbolje teksture izgledaju mutno na podovima i putevima.
