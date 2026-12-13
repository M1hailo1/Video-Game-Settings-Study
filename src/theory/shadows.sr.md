## Šta je to

Senke govore tvojim očima gde se stvari nalaze. Bez njih lik kao da lebdi iznad zemlje, a teško je proceniti koliko je daleko neka kutija ili ivica. One prave i atmosferu scene: nisko večernje sunce sa dugim senkama izgleda potpuno drugačije od podneva.

Pravo svetlo jednostavno ne stiže do mesta iza objekta. Igra ne može da prati svaki zrak svetlosti u realnom vremenu, pa koristi trik kojim računa koje tačke sunce „vidi”. **Kvalitet senki** određuje koliko je taj trik detaljan. Niska podešavanja daju kockaste, nazubljene ivice koje gmižu kad se sunce ili kamera pomere. Visoka daju čiste, oštre ili blago zamućene ivice.

Podešavanje se obično zove **Shadow Quality**, sa opcijama od Low do Ultra. Neke igre ga dele na posebna podešavanja, kao što su **Shadow Resolution**, **Soft Shadows** i **Shadow Distance**.

## Kako radi

Skoro svaka igra koristi **shadow mapping**, koji crta scenu dva puta.

1. **Iz ugla svetla.** Igra postavi kameru tamo gde je sunce i nacrta scenu odatle. Ne čuva boje, nego samo koliko je daleko najbliža površina u svakom pikselu. Ta slika udaljenosti je **shadow mapa**, tekstura od na primer 2048×2048 piksela. Njeni pikseli se zovu **tekseli**, kao pikseli bilo koje teksture.
2. **Iz tvoje kamere.** Dok crta običnu sliku, igra izračuna gde bi svaka tačka na ekranu pala u shadow mapi. Ako shadow mapa na tom mestu ima bližu površinu, nešto stoji između tačke i sunca, pa je tačka u senci.

**Veličina mape** je najvažniji broj. Shadow mapa je razvučena preko cele površine kojoj trebaju senke, pa svaki teksel pokriva parče zemlje. U demou, mapa od 512 preko površine od 50 m daje teksele široke oko 10 cm, i senka ne može da ima detalje manje od toga. Ivice se pretvaraju u stepenice, a tanki objekti kao letvice pergole se raspadaju ili nestaju. Svaki korak naviše (512, 1024, 2048, 4096) prepolovi veličinu teksela, a panel pokazuje koliko centimetara pokriva jedan teksel.

**Udaljenost senki** radi suprotno od veličine mape. Isti broj teksela raširen preko veće površine znači veće teksele i mutnije senke. Iza te udaljenosti objekti uopšte nemaju senke, pa se zato senke ponekad naglo „pojave” dok hodaš ka njima. Igre ovo rešavaju **kaskadnim shadow mapama**: nekoliko shadow mapa, jedna oštra za prostor odmah oko kamere i veće, grublje za dalje delove. Niži preseti obično koriste manje kaskada i kraću udaljenost.

**Filtriranje** određuje kako izgleda ivica senke:

- **Tvrde**: jedno čitanje po pikselu, pa je tačka ili potpuno osvetljena ili potpuno u senci. Vidi se kvadratna ivica svakog teksela.
- **PCF (percentage-closer filtering)**: nekoliko čitanja oko tačke, uprosečenih. Tačka koja je napola u senci dobija pola svetla, pa se stepenice izglade u kratak prelaz.
- **Meke**: ista ideja, ali su čitanja raširena na veću površinu. Zamućenje dobro skriva nisku rezoluciju i više liči na pravo sunce, čije senke postaju mekše što su dalje od objekta. Neke igre idu i dalje sa **PCSS** ili **contact-hardening** senkama, koje su oštre tamo gde objekat dodiruje zemlju, a meke dalje od njega, baš kao u stvarnosti.

Shadow mape imaju još jednu tipičnu grešku, **shadow acne**: površina pogrešno baca senku sama na sebe u obliku pruga, jer je njena dubina u mapi niske rezolucije malo netačna. Igre pomeraju poređenje za malo od površine (_bias_) da bi to sakrile. Previše biasa odvaja senke od objekata, pa izgleda kao da objekti lebde (_peter-panning_).

## Cena performansi

Senke su jedno od najskupljih podešavanja, iz dva razloga.

**Svako svetlo koje baca senke ponovo crta scenu.** Sunce sa 4 kaskade znači 4 dodatna crtanja cele geometrije, svakog frejma. Lampi koja svetli na sve strane treba 6 (po jedno za svaku stranu kocke). To troši vreme grafičke kartice, ali i procesora, jer svaki objekat mora ponovo da se pošalje grafičkoj. Zato kraća udaljenost senki pomaže čak i kad je procesor usko grlo, na primer u velikim otvorenim svetovima punim objekata.

**Shadow mapa troši video memoriju.** U demou svaki teksel zauzima 4 bajta:

| Preset | Veličina mape | Memorija | Jedan teksel na 25 m | Filtriranje |
| ------ | ------------- | -------- | -------------------- | ----------- |
| Low    | 512×512       | 1 MB     | 9,8 cm               | tvrde       |
| Medium | 1024×1024     | 4 MB     | 4,9 cm               | PCF         |
| High   | 2048×2048     | 16 MB    | 2,4 cm               | PCF         |
| Ultra  | 4096×4096     | 64 MB    | 1,2 cm               | meke        |

Svaki korak duplira oštrinu, ali troši 4 puta više memorije, a igra ima ovakvu mapu za svaku kaskadu i za mnoga svetla. Meko filtriranje uz to dodaje još čitanja po pikselu. Prave igre drugačije balansiraju ove brojeve, ali je obrazac isti: prelazak sa Ultra na High često vrati primetan broj frejmova, a razliku je teško uočiti.

## Kada ga koristiti

- **High je obično najbolji izbor.** Ultra uglavnom dodaje oštrinu koju vidiš samo kad stojiš i tražiš je.
- **Smanji senke rano** kad ti treba više frejmova, pre rezolucije ili kvaliteta tekstura. Medium i dalje dobro izgleda u većini igara, posebno sa mekim filtriranjem.
- **Smanji udaljenost senki** (ako je igra ima) kad je procesor usko grlo u igrama otvorenog sveta.
- **Ne isključuj senke** u takmičarskim igrama samo zbog frejmova. Senka iza ugla može da oda protivnika pre nego što ga vidiš. Neke igre na Low uklanjaju senke trave i sitnih objekata, što može da pomogne da uočiš igrače koji leže u travi, pa vredi probati oba.
- **Meke ili oštre** je delom stvar ukusa. Meke senke izgledaju prirodnije i skrivaju nisku rezoluciju, a oštre pokazuju više detalja.
