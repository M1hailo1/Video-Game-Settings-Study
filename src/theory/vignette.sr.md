## Šta je to

**Vinjeta** je slika koja postaje sve tamnija ka uglovima. Stare fotografije je imaju zato što do ivice slike stiže manje svetlosti nego do centra: svetlost tu dolazi pod uglom, a delovi objektiva joj stoje na putu. Kao i obojene ivice, to je mana koje su se dobri moderni objektivi uglavnom rešili.

Preživela je jer je korisna. Oko ide ka najsvetlijem delu slike, pa tamniji uglovi neprimetno guraju pažnju ka sredini. Fotografi i filmski snimatelji je dodaju namerno, a igre su je preuzele od njih. Zgodna je i kao signal: mnoge igre zatamne ivice kada čučneš u senci ili ih zacrvene kada si skoro mrtav.

U meniju se zove **Vignette**, obično samo uključeno ili isključeno, a ponekad je klizač. U nekim igrama se krije u opcijama **Post-processing** ili **Lens Effects**, a u nekima uopšte ne može da se podesi.

## Kako radi

To je **post-processing efekat**, verovatno najjednostavniji na celom ovom spisku:

1. Za svaki piksel igra izračuna udaljenost od centra ekrana, tako da je u centru 0, a u uglovima 1.
2. Udaljenost pretvori u količinu zatamnjenja. Do određene udaljenosti je nula, a odatle glatko raste do pune **jačine** u uglu.
3. Boju piksela pomnoži onim što je ostalo. Na jačini od 75% u uglu ostaje samo četvrtina svetlosti.

Ništa se ne zamućuje i ne pomera: svaki piksel ostaje na svom mestu i samo potamni. Po tome se razlikuje od hromatske aberacije, koja takođe raste ka uglovima, ali kvari oštrinu.

Šta možeš da menjaš u demou:

- **Ivica.** Meka vinjeta počinje blizu centra i jedva se primećuje, samo se oseti. Oštra počinje blizu kraja ekrana i izgleda kao da gledaš kroz cev ili dvogled.
- **Oblik.** Oval prati oblik ekrana i podjednako zatamnjuje sve četiri strane. Krug je ono što daje pravo sočivo: na širokom ekranu leva i desna strana su mnogo dalje od centra nego gornja i donja, pa više potamne. Na ultraširokom monitoru razlika je još veća.
- **Boja.** Crna oduzima svetlost. Sa crvenom pikseli ne idu ka crnoj nego ka crvenoj, i to je ono poznato upozorenje da ti je ostalo malo zdravlja.

Dobre verzije ovo rade **pre tone mappinga**, na pravim količinama svetlosti. Tada veoma jaka lampa blizu ivice ostane svetla, baš kao na kameri. Ako se radi na kraju, na gotovim bojama, lampa se pretvori u bledu sivu mrlju.

## Cena performansi

Nikakva koju bi mogao da izmeriš. To je nekoliko računskih operacija po pikselu, bez dodatnih slika i dodatnih čitanja. Endžini je skoro uvek rade u istom prolazu sa tone mappingom i korekcijom boja.

Cena je **vidljivost**. U uglovima ima manje svetlosti, pa u mračnoj igri može da nestane ono što u njima stoji. To se lako vidi u demou: poster levo i spuštena roletna desno mnogo se teže vide uz jaku vinjetu. Na tamnim prelazima mogu da se pojave i pruge (**banding**), jer ekran za veoma tamne boje ima samo nekoliko nivoa.

## Kada ga koristiti

- **U sporim igrama sa pričom** ostavi je ako ti se sviđa. Blaga vinjeta daje slici dubinu i brzo prestaneš da je primećuješ.
- **U takmičarskim igrama** je isključi. Protivnici dolaze sa strane, a tu ti treba što više svetla.
- **Ako je igra previše mračna**, isključi vinjetu pre nego što pojačaš osvetljenost. Veća osvetljenost izbledi celu sliku, a problem je možda samo u uglovima.
- **Na ultraširokom monitoru** proveri levu i desnu stranu ekrana. Ako su previše tamne, igra koristi krug koji ne odgovara tako širokoj slici.
- **Ne očekuj više frejmova** kada je isključiš.
- **Crvene ivice kada imaš malo zdravlja** često su posebna stvar koju ovo podešavanje ne isključuje, jer ti govore nešto važno.
