## Šta je to

Ovo podešavanje menja koliko se kamera pomera sama, bez tvog miša. Iza njega su dva različita efekta:

- **Drmanje kamere** (camera shake): kratak potres posle eksplozije, udarca ili pucnja.
- **Ljuljanje pri hodu** (head bob): stalno njihanje u ritmu koraka, najčešće u igrama iz prvog lica.

Oba postoje zbog utiska. Eksplozija koja ne pomeri sliku deluje slabo, a hod bez ljuljanja podseća na klizanje.

## Kako radi

### Udar koji slabi

Igra pamti jedan broj: jačinu udara. Eksplozija ga poveća, a zatim se on polako vraća na nulu. Bliža eksplozija doda više od daleke.

Demo taj broj kvadrira pre nego što pomeri kameru. Tako mali udari ostanu mali, a kraj velikog potresa bude mek. Na grafikonu isprekidana linija pokazuje granicu, a puna linija gde je kamera zaista.

### Pomeranje ili rotacija

Kamera može da se **pomeri** ili da se **okrene**, a razlika je velika:

- Pomeranje od 9 cm pomeri metu na 20 metara za istih 9 cm. To se jedva vidi.
- Rotacija od samo 2,6 stepeni pomeri istu metu za oko 90 cm.

Zato rotacija deluje mnogo jače i mnogo više smeta ciljanju. Uključi „Nišan“, izaberi jednu pa drugu vrstu i uporedi red „Promašaj na 20 m“.

### Zašto neko drmanje izgleda jeftino

Najlakše je da kamera svaki put skoči na nasumično mesto. Slika tada treperi, a oko ne može da je prati.

Bolji način je **glatki šum** (na primer Perlinov šum). I on je nepredvidiv, ali su susedne vrednosti slične, pa kamera klizi umesto da skače.

### Ljuljanje u ritmu koraka

Dva koraka čine jedan ciklus. Glava se u njemu dva puta spusti i podigne, a samo jednom ode levo i desno. Igra zato koristi dva talasa, od kojih je jedan duplo brži.

Ritam zavisi od pređenog puta, a ne od vremena. Zato se ljuljanje samo ubrza kada potrčiš i smiri kada staneš.

### Zašto nekima bude muka

Oči vide da se glava ljulja, a unutrašnje uvo javlja da mirno sediš. Mozak dobija dve suprotne poruke, pa se kod nekih ljudi javi mučnina. Najviše smeta ono što traje, a to je baš ljuljanje pri hodu.

U stvarnom hodu ljuljanje skoro ne primećuješ, jer oči same ispravljaju pokrete glave. Ptice to rade celom glavom: pogledaj kanarinca u kavezu. Kavez i telo se njišu, a glava ostaje na mestu.

**Tačka na sredini ekrana** nekima pomaže, jer oči dobiju nešto što miruje.

## Kako se zove u igrama

- **Camera Shake** ili **Screen Shake** je drmanje.
- **Head Bob**, **Camera Bob** ili **Camera Sway** je ljuljanje.
- **Camera Movement** ili **Reduce Motion** ponekad menja oba odjednom.
- **Weapon Bob** je njihanje oružja u rukama. Ono često ostaje i kada se ljuljanje kamere isključi, kao kavez u demou.
- **Persistent Dot** ili **Center Dot** je tačka na sredini, obično među opcijama pristupačnosti.

## Cena performansi

Nema je. Kamera se u svakom frejmu ionako postavlja, a ovo je samo nekoliko dodatnih računanja. Promeni ga zbog udobnosti, a ne zbog frejmova.

## Kada ga koristiti

- **Ako ti u igrama bude muka,** prvo isključi ljuljanje, pa drmanje. Pomaže i šire vidno polje, a zamućenje pokreta isključi.
- **U takmičarskim igrama** isključi sve što možeš. Metu je lakše pratiti kada slika miruje.
- **U igrama sa pričom i hororima** ostavi bar nisko, jer je utisak deo igre.
- **Ako igra nudi samo jedan klizač,** 30 do 40 odsto je dobar početak: udari se osete, a slika ostane čitljiva.
