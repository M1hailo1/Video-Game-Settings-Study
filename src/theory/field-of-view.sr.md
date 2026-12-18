## Šta je to

**Vidno polje** (Field of View, FOV) je ugao sveta igre koji stane na ekran. Na 60° vidiš uzak deo pravo ispred sebe, kao da gledaš kroz prozor. Na 110° vidiš i dobar deo onoga što je pored tebe.

Sam ekran se pritom ne povećava, pa širi pogled ima svoju cenu: sve mora da se smanji da bi stalo. Široko vidno polje prikazuje veći deo sveta, ali je svaka stvar u njemu manja.

Ovo je uglavnom podešavanje igara iz prvog lica, najčešće klizač između otprilike 60 i 120 stepeni. Mnoge igre imaju i drugi klizač, za **vidno polje oružja** (viewmodel FOV). Igre iz trećeg lica umesto toga često nude **udaljenost kamere**, koja takođe prikazuje više okoline, ali tako što pomera kameru unazad.

## Kako radi

U svakom frejmu igra projektuje 3D svet na ravan ekran. Vidno polje određuje koliko je široka piramida prostora koja se na njega sabija. Sve što je unutra se crta, a sve što je van nje se preskače. Mala mapa u demou prikazuje tu piramidu odozgo: pune tačke su mete koje vidiš, a prazne su one koje su blizu, ali van kadra.

Promena ugla radi četiri stvari odjednom:

- **Vidiš više sa strane.** U hodniku je meta koja je na 60° već izašla iz kadra na 110° i dalje vidljiva.
- **Stvari ispred tebe postaju manje.** U odnosu na 90°, daleka meta je na 60° oko 1,7 puta veća, a na 120° nešto veća od polovine. Upravo tako radi zum: snajperski nišan je samo veoma usko vidno polje.
- **Brzina deluje drugačije.** Brzina trčanja u demou se nikad ne menja, ali pod širokim uglom zidovi jure pored ivica ekrana i sve deluje mnogo brže. Trkačke igre to namerno koriste i malo prošire pogled kad ubrzaš. Mnoge pucačine rade isto kad sprintaš.
- **Ivice se razvlače.** Ravan ekran ne može da prikaže širok ugao bez izobličenja. Lopta na sredini izgleda okruglo, ali na ivici postaje jaje: oko 1,15 puta šira nego viša na 60°, 1,4 puta na 90° i 2 puta na 120°. Stani u demou i okreni se tako da okrugla lampa dođe na ivicu.

Razvlačenje nije greška. Slika bi izgledala ispravno kad bi ti oko bilo toliko blizu monitora da ekran zauzima isti ugao kao vidno polje igre. Niko ne sedi tako blizu, pa ivice izgledaju razvučeno.

**Horizontalno ili vertikalno?** Isti broj može da znači različite stvari. Neke igre mere ugao po širini ekrana, druge od vrha do dna, a neke starije koriste širinu starog 4:3 ekrana. Na običnom 16:9 ekranu:

| Horizontalno (16:9) | Vertikalno | Horizontalno (4:3) |
| ------------------- | ---------- | ------------------ |
| 60°                 | 36°        | 47°                |
| 70°                 | 43°        | 55°                |
| 90°                 | 59°        | 74°                |
| 106°                | 74°        | 90°                |
| 120°                | 89°        | 105°               |

Zato „90“ u jednoj igri može da izgleda kao „106“ u drugoj. Ako hoćeš isti pogled svuda, prvo saznaj koji ugao igra meri. Na **ultraširokom** monitoru većina igara zadržava vertikalni ugao i dodaje sliku sa strane.

**Vidno polje oružja.** Ako se oružje crta pod istim širokim uglom kao i svet, postaje sitno i čudno razvučeno. Zato ga mnoge pucačine crtaju sa posebnim, užim vidnim poljem. Menja se samo izgled oružja, a ne mesto gde hici pogađaju.

**Mučnina.** Usko vidno polje na ekranu koji ti je blizu lica čest je uzrok mučnine u igrama iz prvog lica. Igra prikazuje mali deo sveta, ali ga razvlači preko velikog dela tvog vida, pa svako okretanje deluje preterano. Širi pogled često pomaže. Ipak, nije isto za sve: nekima smeta baš brzo kretanje po ivicama veoma širokog pogleda.

## Uticaj na performanse

Mali do srednji, zavisno od igre. Broj piksela ostaje isti, ali je u širem pogledu više objekata, pa procesor i grafička kartica imaju više toga da pripreme i nacrtaju. U zatvorenom hodniku to jedva primećuješ. U otvorenom svetu ili velikom meču za više igrača, prelazak sa 70° na 110° može da odnese primetan deo frejmova.

To je i jedan od razloga zašto su konzolne igre godinama koristile uzak pogled: sa manje objekata na ekranu lakše je održati stabilan broj frejmova. Drugi razlog je udaljenost od televizora.

## Kada ga menjati

- **Na monitoru za stolom:** kreni od 90 do 100° horizontalno. Sediš blizu i ekran zauzima veliki deo tvog vida, pa širi ugao deluje prirodno.
- **Na televizoru preko puta sobe:** obično je dovoljno od 70 do 80°. Ekran sa kauča izgleda malo, pa bi neprijatelji pod širokim uglom bili sićušni.
- **U brzim pucačinama za više igrača:** od 100 do 110° pomaže da primetiš neprijatelje sa strane. Preko toga se daleki neprijatelji teško vide i pogađaju.
- **Ako ti je muka,** prvo proširi pogled, u koracima od 5 do 10°. Pomaže i da isključiš zamućenje pokreta i podrhtavanje kamere.
- **Ako želiš filmski izgled** u sporijoj igri sa pričom, uži pogled čuva likove i lica krupnim i bez izobličenja.
- **Daj sebi vremena.** Svaka promena je čudna prvih pola sata. Izaberi vrednost i drži je se neko vreme, jer se i tvoje nišanjenje navikava na nju.
