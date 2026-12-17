## Šta je to

I zatvorenih očiju možeš da kažeš odakle dolazi zvuk: vrata sa tvoje leve strane, koraci iza tebe, ptica iznad tebe. Imaš samo dva uva, pa tvoj mozak to izračuna iz malih razlika između onoga što čuje svako uvo i iz toga kako tvoja glava i uši promene zvuk dok putuje do njih.

Običan **stereo** može samo da učini zvuk glasnijim u jednom uvu nego u drugom. To je dovoljno za levo i desno, ali zvuk ispred tebe i isti zvuk iza tebe na kraju budu potpuno isti, a zvuk iznad tebe samo stoji u sredini. **Prostorni zvuk** oponaša ono što tvoja glava i uši rade zvuku, pa na običnim slušalicama zvuči kao da dolazi sa stvarnog mesta oko tebe, uključujući iza, iznad i ispod.

Podešavanje ima mnogo imena: **Spatial Audio**, **3D Audio**, **HRTF**, **Binaural** ili **Headphone Mode**. Windows, konzole i slušalice imaju i svoje verzije, kao što su **Windows Sonic**, **Dolby Atmos for Headphones** i **DTS Headphone:X**.

## Kako uši pronalaze zvuk

Mozak koristi tri glavna traga:

1. **Razlika u vremenu.** Zvuk sa leve strane stigne do levog uva malo pre nego do desnog, najviše oko 0,7 milisekundi. Mozak to primeti, uglavnom kod dubokih zvukova.
2. **Razlika u jačini.** Glava blokira deo zvuka, pa ga dalje uvo čuje tiše. Ova „senka glave” radi uglavnom za visoke zvukove, jer duboki zaobilaze glavu.
3. **Oblik uva.** Nabori spoljašnjeg uva odbijaju zvuk u ušni kanal malo drugačije za svaki pravac, što utiša neke visoke frekvencije a pojača druge. Prva dva traga su ista za svaku tačku na kupi oko linije između tvojih ušiju (**kupa nejasnoće**, cone of confusion), a ovaj je ono što razlikuje napred od nazad i gore od dole.

Zato je bitan i sam zvuk: koraci i klikovi imaju širok opseg frekvencija i lako se lociraju, dok je glatko duboko zujanje teško. Probaj različite zvukove u demou.

## Kako radi

Svi ovi tragovi zajedno se zovu **funkcija prenosa glave** (head-related transfer function, **HRTF**): opis toga kako se zvuk iz jednog pravca promeni na putu do svakog uva. Meri se u tihoj prostoriji sa sićušnim mikrofonima u ušima osobe ili **veštačke glave**, kao one u demou, dok zvučnik pušta test zvuk iz stotina pravaca oko nje.

Igra onda zna gde je svaki zvuk u odnosu na tvoju glavu. Za svaki zvuk uzme izmerene filtere za taj pravac (ili pomeša najbliže) i propusti zvuk kroz njih, jedan filter po uvu. To se zove **konvolucija**. Rezultat je stereo signal koji nosi sva tri traga, pa mozak čuje zvuk „tamo negde” umesto u svojoj glavi. Udaljenost se dodaje povrh toga: što je zvuk dalji, to je tiši, a mnoge igre dodaju i odjek prostorije.

Demo koristi HRTF koji je ugrađen u tvoj pregledač. **Mono** šalje isti zvuk u oba uva, **Stereo panovanje** menja samo jačinu u svakom uvu (ono što igre rade kad je prostorni zvuk isključen), a **Prostorni (HRTF)** ga filtrira na gore opisan način. Prati merače za uši: na putanji „Preko glave” stereo panovanje se jedva pomera dok dron prolazi preko tebe.

Prostorni zvuk ima dve granice koje vredi znati:

- **Svačije uši su drugačije.** HRTF izmeren na tuđim ušima radi dobro za većinu ljudi, ali ne za sve. Neki čuju zvukove ispred kao da su iza, ili sve malo previsoko. Neke igre ti daju da biraš između nekoliko HRTF profila: probaj ih i zadrži onaj koji zvuči najprirodnije.
- **Potrebne su slušalice.** Na zvučnicima svako uvo čuje oba zvučnika, što pomeša pažljivo filtrirane leve i desne signale. Za zvučnike umesto toga koristi podešavanje igre za zvučnike ili surround.

## Uticaj na performanse

Filtriranje zvuka za jedan pravac je jeftino za moderan procesor, ali igra može da pušta desetine ili stotine zvukova odjednom, i svaki od njih treba svoje filtere, ažurirane kad god se zvuk ili tvoja glava pomeri. Zato igre obično daju prostorni zvuk samo najvažnijim zvukovima, kao što su koraci, pucnji i glasovi, a tihe pozadinske zvukove mešaju na običan način.

U praksi, trošak je nekoliko procenata jednog jezgra procesora i nema vidljiv uticaj na broj sličica u sekundi. Prostorni zvuk nikad nije podešavanje koje treba isključiti radi boljih performansi.

## Kada ga koristiti

- **Uključi ga kad koristiš slušalice**, naročito u takmičarskim pucačinama, gde to da li čuješ korake iznad, ispod ili iza sebe može da odluči borbu.
- **Koristi samo jednu vrstu odjednom.** Ako igra ima svoju HRTF opciju, isključi Windows Sonic ili Dolby Atmos for Headphones, i obrnuto. Dvostruko filtriranje čini da zvuk zvuči čudno i da se teže locira.
- **Isključi ga na zvučnicima** i umesto toga izaberi podešavanje igre za zvučnike.
- **Ako ti se čini da zvuci dolaze sa pogrešnog mesta**, probaj druge HRTF profile ako ih igra ima. Ako ništa ne deluje kako treba, običan stereo je i dalje bolji od prostornog miksa koji te zbunjuje.
