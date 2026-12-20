## Šta je to

Stari filmovi i fotografije nikad nisu savršeno glatki. Pogledaj izbliza sivo nebo i videćeš sitne tačkice koje igraju iz kadra u kadar. To je **filmsko zrno**: filmska traka je prekrivena sićušnim kristalima koji reaguju na svetlost, i od njih posle razvijanja nastaje slika. Što je film osetljiviji, zrno je krupnije, pa ga najviše ima u noćnim scenama.

Slika u igri nema filmsku traku, pa ispadne savršeno čista. Podešavanje **Film Grain** dodaje preko nje pokretni šum, da bi izgledala kao nešto snimljeno kamerom. Najviše ga koriste horor igre, ratne igre i igre koje imitiraju stare filmove.

U meniju može samo da se uključi ili isključi, ili ima klizač za jačinu. Nekad se zove i **Grain** ili **Noise**.

## Kako radi

To je **post-processing efekat**, i to jedan od najjednostavnijih:

1. Za svaki piksel igra uzme nasumičan broj između -1 i 1. Neke igre ga računaju, a neke ga čitaju iz male gotove teksture sa šumom, koja se ponavlja preko ekrana.
2. Taj broj pomnoži **jačinom** i doda ga na boju piksela. Neki pikseli postanu malo svetliji, neki malo tamniji, a prosečna osvetljenost ostane ista.
3. Trenutak kasnije uradi isto sa novim brojevima, pa se šum kreće.

Radi na samom kraju, posle **tone mappinga**, kada slika već ima konačne boje. Inače bi drugi efekti, kao bloom ili izoštravanje, obrađivali šum kao da je deo scene.

Nekoliko detalja odlučuje da li će ličiti na film ili na loš TV signal:

- **Osvetljenost.** Na pravom filmu zrno se najviše vidi u tamnim i srednjim tonovima, a u čistoj beloj skoro nestane. Tako je i u demou: uporedi prozor i vrata pod lupom.
- **Veličina.** Zrno od jednog piksela je veoma sitno, a na 4K ekranu skoro nevidljivo. Krupnije se lakše vidi, ali izgleda grublje i sakrije više detalja. Zato bolje verzije vezuju veličinu zrna za veličinu ekrana, a ne za piksele.
- **Kretanje.** Film ima 24 sličice u sekundi, pa se i zrno na njemu menja 24 puta u sekundi. Ako ga igra menja u svakom frejmu na 144 FPS, oko spoji nekoliko šara u jednu i isto zrno deluje slabije. A ako se uopšte ne pomera, izgleda kao da gledaš kroz prljav prozor.
- **Boja.** Šum koji je isti za crvenu, zelenu i plavu menja samo osvetljenost i liči na crno-beli film. Poseban šum za svaku boju daje šarene tačkice, kao na fotografiji telefonom u mraku.

### Može i da sakrije manu

Ekrani obično prikazuju 256 nivoa svake boje. Na tamnom nebu ili u magli to nije dovoljno za gladak prelaz, pa se vide široke pruge, takozvani **banding**. Malo šuma razbije ivice pruga i prelaz opet izgleda glatko. Taj trik se zove **dithering**. Mnoge igre uvek koriste njegovu veoma slabu verziju, čak i kada je filmsko zrno isključeno.

## Cena performansi

Praktično nikakva. To je jedan nasumičan broj i jedno sabiranje po pikselu, bez dodatnih slika i najviše sa jednom sićušnom teksturom šuma. Razliku u broju frejmova nećeš videti.

Cena ipak postoji na drugom mestu. Ako **strimuješ ili snimaš** igru, zrno je težak posao za kompresiju videa: svaki frejm je pun novih nasumičnih detalja koji ne mogu da se predvide iz prethodnog. Pri istom bitrejtu snimak izgleda lošije, sa vidljivijim kockicama. Ni tehnike za upscaling, kao što su DLSS i FSR, ne vole šum, pa zrno treba dodati tek posle njih.

## Kada ga koristiti

- **Ovo je stvar ukusa.** Ne menja ni performanse ni ono što se dešava u igri, pa probaj oba i zadrži ono što ti se više sviđa.
- **Ostavi ga uključenog** u sporim, mračnim igrama sa atmosferom, ako voliš filmski izgled. Umetnici često računaju na njega, a previše čiste površine uz njega deluju manje veštački.
- **Isključi ga** ako hoćeš čistu i oštru sliku ili ako ti treperenje umara oči.
- **U takmičarskim igrama** ga isključi. Pokretni šum u mraku je baš ono što ne želiš tamo gde možda stoji protivnik.
- **Isključi ga kada strimuješ** ili snimaš, jer će video izgledati bolje pri istom bitrejtu.
- **Ako vidiš pruge na tamnom nebu**, nizak nivo zrna može da pomogne.
