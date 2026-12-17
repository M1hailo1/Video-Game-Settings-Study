## Šta je to

Filmska kamera ne pravi trenutni snimak. Njen zatvarač ostaje otvoren kratko vreme, često pola svakog frejma, i sve što se pomeri za to vreme ostavi mrlju na slici. Na 24 frejma u sekundi upravo te mrlje čine da filmovi izgledaju glatko: tvoje oko spaja zamućene frejmove u jedan neprekidan pokret.

Igra crta svaki frejm kao savršen, zamrznut trenutak. Bez pomoći, brz objekat samo skače iz jednog oštrog položaja u sledeći. **Zamućenje pokreta** (motion blur) namerno vraća tu mrlju kamere: stvari koje se brzo kreću preko ekrana razvuku se duž puta koji su prešle od prošlog frejma.

Podešavanje se obično zove **Motion Blur**, kao uključeno/isključeno, nekoliko nivoa ili klizač za jačinu. Neke igre ga dele na **Camera Motion Blur** (zamućenje kad okrećeš pogled) i **Object Motion Blur** ili **Per-Object Motion Blur** (zamućenje na likovima, autima i točkovima koji se kreću).

## Kako radi

Moderne igre zamute svaki piksel tačno onoliko koliko se pomerio, pomoću **bafera brzina** (velocity buffer, zove se i **vektori kretanja**, motion vectors):

1. **Brzina.** Pored obične slike, igra još jednom nacrta scenu u drugu teksturu. Umesto boja, svaki piksel čuva koliko se pomerio na ekranu od prošlog frejma. Da bi to znala, igra pamti položaj kamere i svakog objekta iz prošlog frejma i poredi ih sa trenutnim. Prikaz „Vektori kretanja” u demou pokazuje ovu teksturu: boja je smer, a osvetljenost brzina.
2. **Pločice.** Ekran se podeli na male pločice (32 × 32 piksela u demou) i za svaku se nađe njen najbrži pokret. Onda svaka pločica pogleda i svoje susede. Bez ovog koraka auto koji se kreće bi se zamutio samo unutar svoje konture, jer se put iza njega ne pomera. Sa njim pikseli puta pored auta znaju da nešto brzo prolazi i razmažu auto preko sebe.
3. **Zamućivanje.** Svaki piksel pročita sliku nekoliko puta duž tog pokreta (to su **uzorci**) i napravi prosek onoga što nađe. Svako čitanje se meri po dubini i brzini, da se mirna pozadina ne bi razmazala preko brzog objekta ispred nje.

**Jačina** radi kao zatvarač kamere: 100% razmaže ceo put koji je objekat prešao tokom frejma, 50% samo polovinu. Premalo uzoraka za dugo zamućenje vidi se kao odvojene kopije objekta umesto glatke mrlje, pa zato viši nivoi obično povećaju oboje.

Pošto zamućenje prati pokret _između dva frejma_, zavisi od broja frejmova. Na 30 FPS objekat se po frejmu pomeri duplo više nego na 60, pa je i mrlja duplo duža. Na 144 FPS jedva se vidi. Probaj opciju „30 FPS” u demou.

Starije igre su često imale samo **zamućenje kamere**, koje pokret svakog piksela računa samo iz dubine i pomeranja kamere. Jeftinije je, ali objekti koji se kreću se ne zamute (ili se zamute pogrešno) kad ih kamera prati. Zato su igre trka bile među prvima koje su koristile zamućenje po objektu: auto ostaje oštar, a njegovi točkovi i svet oko njega se zamute.

## Uticaj na performanse

Zamućenje pokreta je prilično jeftin **post-processing** efekat, ali nije besplatan. Scena mora da se nacrta i u bafer brzina (u mnogim endžinima se to ionako radi, jer su **TAA**-u i **upscalerima** kao DLSS i FSR potrebni isti vektori kretanja). Posle toga dolaze mali prolazi za pločice i konačno zamućenje, gde svaki piksel čita sliku 2 × broj uzoraka puta. U demou, High (16 uzoraka) znači oko 35 čitanja teksture po pikselu, a dodatne teksture zauzimaju nekoliko megabajta video memorije.

U tipičnoj igri zamućenje pokreta košta nekoliko procenata frejmova. Pikseli koji se ne pomeraju potpuno preskaču zamućenje, pa mirna slika ne košta skoro ništa.

## Kada ga koristiti

- **Uključi ga na 30 FPS.** Na konzolama i sporim računarima seckav pokret postaje mnogo prijatniji za gledanje. Za to je i napravljeno.
- **Na velikom broju frejmova drži ga nisko ili isključeno.** Na 120 FPS i više pokret je već gladak, a zamućenje samo oduzima detalje.
- **Isključi ga u takmičarskim igrama.** Kad se brzo okreneš, zamućenje sakrije baš ono što pokušavaš da vidiš.
- **Isključi ga ako ti pozli od njega.** Jako zamućenje kamere je čest uzrok mučnine u igrama. Ako igra razdvaja zamućenje kamere i objekata, ostavljanje samo zamućenja objekata je dobra sredina.
- **Ne isključuj ga samo zbog frejmova.** Dobitak je mali. Isključi ga zato što ti se ne sviđa kako izgleda, a ne zbog performansi.
