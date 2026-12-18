## Šta je to

Analogna palica bi trebalo da stane tačno na sredinu kad je pustiš. U praksi to nikad nije slučaj. Opruge nisu savršene, a posle više meseci igranja palica se zaustavlja malo u stranu. Igra to ne može da razlikuje od laganog pritiska palca, pa kamera počinje sama da se okreće ili lik hoda bez tebe. To se zove **klizanje palice** (stick drift).

**Mrtva zona** (dead zone) je mala oblast oko sredine palice u kojoj igra ignoriše svaki pokret. Ako palica miruje unutar nje, ništa se ne dešava. Igra počinje da reaguje tek kad je gurneš preko ivice.

Podešavanje je obično klizač, često posebno za levu palicu (kretanje) i desnu (kamera). Mala zona daje veću preciznost, ali klizanje može da se primeti. Velika sakriva i jako istrošenu palicu, ali moraš da je gurneš dalje pre nego što se išta desi.

## Kako radi

Kontroler javlja položaj svake palice kao dva broja, levo–desno i gore–dole, od -100% do 100%. Igra ih propušta kroz mrtvu zonu pre nego što ih upotrebi.

**Oblik.** Postoje dva uobičajena načina da se odredi šta je „blizu sredine“:

- **Kružna** (radial). Igra meri koliko je palica udaljena od sredine, u bilo kom smeru. Svi smerovi se ponašaju isto. Ovo je bolji izbor za nišanjenje.
- **Po osama** (axial). Svaki smer se proverava posebno: ako je palica samo malo gore ili dole, taj deo se odbacuje. Zona izgleda kao krst. Skoro vodoravan pokret postaje potpuno vodoravan, pa se blago kosi pokreti **lepe za ose**. To je korisno kad hoćeš da hodaš pravo, ali smeta kad metu pratiš ukoso. Gledaj tirkizni trag u demou dok palica ide ukrug.

**Šta se dešava na ivici.** Kad je zona 25%, prvi nagib koji igra primeti je 25%. Kad bi taj broj samo prosledila dalje, kamera bi iz mirovanja skočila pravo na četvrtinu brzine i sporo, fino nišanjenje bi bilo nemoguće. Zato dobre igre ponovo **skaliraju** ono što ostane: ivica zone postaje 0%, a pun nagib ostaje 100%. Grafik u demou pokazuje razliku: linija koja kreće od nule ili linija sa stepenikom.

**Spoljna mrtva zona.** Neke igre imaju i drugu zonu, na samom kraju hoda. Istrošena palica možda nikad ne dođe do punih 100%, pa se sve preko otprilike 95% računa kao pun nagib. Inače nikad ne bi mogao da se okrećeš ili trčiš punom brzinom. Demo ovu zonu ne prikazuje.

**Zašto palice klize.** Većina kontrolera čita palicu malim senzorima u kojima kontakt klizi po otpornoj stazi (**potenciometri**). Staza se troši i u nju ulazi prašina, pa se očitavanje pomera od sredine. Novije palice sa **Holovim efektom** (Hall effect) i **TMR** palice mere polje magneta bez ikakvog dodira, pa nema šta da se troši na isti način. Mala mrtva zona je i njima potrebna, jer ni opruga nije savršena.

**Demo** koristi tri izmišljene palice koje miruju 3%, 12% i 22% od sredine. Simulirani palac pusti palicu, malo je gurne, gurne je skoro vodoravno, pa napravi krug. Ako povežeš pravi kontroler i pomeriš desnu palicu, demo čita direktno nju, pa možeš da vidiš gde miruje tvoja.

## Uticaj na performanse

Nikakav. To je nekoliko računskih operacija po frejmu nad dva broja.

Ipak, može da utiče na to koliko brzo igra **deluje**. Kad je mrtva zona velika, palcu treba trenutak duže da izađe iz nje, pa svaki pokret počinje malo kasnije.

## Kako je podesiti

- **Nađi najmanju vrednost bez klizanja.** Pusti palicu i smanjuj mrtvu zonu dok kamera ne počne sama da se pomera, pa je povećaj za 2 ili 3%. To je najbolja vrednost za tvoj kontroler.
- **Nov kontroler:** obično je dovoljno od 5 do 10%.
- **Stariji kontroler:** od 10 do 20%. Ako ti treba više od otprilike 25%, vreme je da palicu očistiš, popraviš ili zameniš.
- **Pucačine:** drži zonu desne palice što manjom. Nišanjenje se sastoji od sitnih pokreta, a mrtva zona uklanja upravo njih.
- **Leva palica:** može da ima veću zonu, jer hodanje traži manje preciznosti od nišanjenja.
- **Proveri je ponovo na svakih nekoliko meseci.** Palice se troše polako, pa vrednost koja je prošle godine bila dobra danas možda nije dovoljna.
