## Šta je to

Igra ne šalje „zvuk” kao jedan signal. Ona šalje skup **kanala**, po jedan za svaki zvučnik za koji očekuje da ga imaš. **Podešavanje zvučnika** kaže igri kakav taj skup treba da bude:

- **Slušalice**: dva kanala, po jedan za svako uvo, filtrirana tako da zvuci deluju kao da dolaze sa svih strana (vidi Prostorni zvuk).
- **Stereo**: dva kanala, **levi** i **desni**, za dva zvučnika ili TV.
- **5.1**: pet pravih zvučnika oko tebe (prednji levi, **centralni**, prednji desni i dva **surround** zvučnika malo iza tebe) i jedan **sabvufer** za duboke basove. „.1” je sabvufer: on nosi samo najniže tonove, pa se računa kao desetina kanala.
- **7.1**: kao 5.1, ali surround zvučnici se pomeraju sa strane, a iza tebe stoje još dva.

Podešavanje treba da odgovara onome što zaista imaš. Ako ne odgovara, igra i tvoja oprema se ne slažu oko toga gde koji zvuk treba da ode, i nešto se usput izgubi.

## Kako radi

**Igra smešta svaki zvuk između zvučnika.** Za svaki zvuk zna iz kog pravca dolazi u odnosu na tebe. Onda ga šalje na dva zvučnika sa obe strane tog pravca, više na onaj koji je bliži. Helikopter tačno ispred tebe svira iz centralnog zvučnika. Kad krene udesno, prelazi iz centralnog u prednji desni zvučnik, pa u desni surround, i tako redom oko tebe. To se zove **panovanje**. Ukupna snaga ostaje ista, pa zvuk ne menja jačinu dok se kreće.

**Stereo može da panuje samo između levog i desnog.** Zvuk iza tebe završi na istom mestu kao i zvuk ispred tebe, u sredini. Zato stereo ne može da razlikuje napred od nazad.

**Dijalog obično ima svoj kanal.** Kod 5.1 i 7.1 glasovi idu na **centralni** zvučnik, pa ostaju jasni i ispred tebe šta god da se dešava okolo. Kod stereo zvuka se dele podjednako na levi i desni, pa zvuče kao da dolaze iz sredine.

**Sabvufer dobija samo duboke tonove.** Eksplozije, motori i udari rotora helikoptera šalju mu se kroz filter koji propušta samo basove, obično ispod oko 120 Hz. Kod tako niskih zvukova jedva čujemo iz kog pravca dolaze, pa jedan sabvufer može da stoji bilo gde u sobi.

**Kad se podešavanje i oprema ne poklapaju:**

- **Više kanala nego zvučnika** (na primer 7.1 na dva zvučnika): višak kanala nema gde da ode. Windows ili AV prijemnik ih često umešaju u zvučnike koje imaš, što spasava zvuk, ali ne i njegov pravac: sve iza tebe sada dolazi spreda. Ako ih ništa ne umeša, jednostavno se izgube. Izgubljen centralni kanal je klasičan razlog za „ne čujem dijalog”. Demo prikazuje ovaj drugi slučaj, da bi se videlo šta je bilo u izgubljenim kanalima.
- **Manje kanala nego zvučnika** (na primer stereo na 5.1): višak zvučnika ne dobija ništa i ćuti. Neki prijemnici umeju da rade **upmix**, odnosno da pogađaju šta da im pošalju, ali pravi pravci iz igre su izgubljeni.
- **Režim za slušalice na zvučnicima**: igra filtrira zvuk kao da ide pravo u svako uvo. Sa zvučnika svako uvo čuje i drugi zvučnik i sobu, pa filtriranje zvuku samo čudno promeni boju, umesto da ga smesti oko tebe.
- **Stereo ili surround na slušalicama**: stereo radi, ali bez napred i nazad. Surround kanali se umešaju u dva, čime se opet gube isti pravci. Režim za slušalice u igri radi mnogo bolje.

U demou panel prikazuje svaki kanal i da li svira, gubi se ili ćuti. Izgubljeni kanali se u sobi vide kao crveni obrisi tamo gde je igra očekivala zvučnik. Demo pravi svaki zvučnik tvoje opreme oko tebe istim filtrima za uši kao Prostorni zvuk, pa na slušalicama čuješ gde koji zvučnik stoji.

## Uticaj na performanse

Ništa vredno pomena. Igra ionako računa pravac svakog zvuka, a deljenje na dva, šest ili osam kanala je par množenja po zvuku. Režim za slušalice košta malo više, jer svaki zvuk filtrira za svako uvo, ali i to je sitnica u poređenju sa grafikom.

## Kada koristiti

- **Podesi tačno ono što imaš.** Slušalice za bilo koje slušalice, Stereo za dva zvučnika, TV ili laptop, a 5.1 ili 7.1 samo ako je zaista povezano toliko zvučnika.
- **Proveri i Windows.** U podešavanjima zvuka raspored zvučnika na izlaznom uređaju (Stereo, 5.1 ili 7.1) treba da se poklapa sa igrom. Mnoge igre ga čitaju odatle, a pogrešan može da odseče kanale pre nego što igra uopšte dođe na red.
- **Na TV-u ili saundbaru** koristi Stereo, osim ako stvarno ima surround zvučnike. Većina televizora ionako umeša surround u dva kanala.
- **Na slušalicama koristi režim za slušalice u igri**, ili Stereo sa uključenim prostornim zvukom. Ne biraj 7.1 zbog „boljeg” zvuka: dva uva ne mogu da čuju osam kanala bez filtriranja koje režim za slušalice već radi.
- **Ako dijalog nestane ili je jako tih,** verovatno se gubi centralni kanal. Podesi igru i Windows na isti raspored, ili oba prebaci na Stereo.
