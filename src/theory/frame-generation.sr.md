## Šta je to

**Generisanje frejmova** ubacuje izmišljene frejmove između onih koje je igra stvarno nacrtala. Igra nacrta 60 frejmova u sekundi, grafička kartica doda po jedan između svaka dva, a ekran prikaže 120. Pokret izgleda glatkije, ali sama igra ne radi ništa brže.

U meniju ćeš ga naći kao **DLSS Frame Generation** (NVIDIA), **FSR Frame Generation** (AMD) ili **XeSS Frame Generation** (Intel). Pored njega ponekad stoji i množilac:

| Množilac | Generisanih frejmova između dva prava | Od 60 pravih FPS | Udeo izmišljenih slika |
| -------- | ------------------------------------- | ---------------- | ---------------------- |
| 2x       | 1                                     | 120              | 50%                    |
| 3x       | 2                                     | 180              | 67%                    |
| 4x       | 3                                     | 240              | 75%                    |

## Kako radi

### Dva frejma i put između njih

Kad bi kartica samo pomešala dve slike, sve bi se videlo duplo i poluprovidno. Zato mora da zna **kuda se šta kretalo**:

1. **Igra nacrta dva prava frejma.** Uz svaki isporuči i **vektore kretanja**: koliko se svaki piksel pomerio od prethodnog frejma. Iste podatke koristi i upscaling.
2. **Vektori se pomere na sredinu.** Ako se stub pomerio za 20 piksela, u frejmu na pola puta treba da bude na desetom pikselu.
3. **Boje se uzmu iz oba frejma.** Svaki piksel prati svoj vektor unazad do starijeg frejma i unapred do novijeg, pa se te dve boje pomešaju.
4. **Rupe se popune.** Kad se auto pomeri, otkrije deo puta koji se vidi samo u jednom od dva frejma. Ni na ivicama ekrana neke stvari ne postoje u oba. Tu kartica mora da pogađa.

### Gde greši

Pauziraj demo i idi sliku po sliku. Greške su uvek na istim mestima:

- **Točkovi.** Vektor je prava linija, a točak se okreće u krug. Ako između dva frejma napravi pola kruga, prava putanja prolazi kroz njegovu sredinu i točak se raspadne.
- **Senke.** Vektor kaže kako se kreće **put**, a ne senka na njemu. Zato asfalt povuče senku automobila za sobom, pa se ona vidi duplo.
- **Ivice stvari koje se kreću**, tamo gde se otkriva pozadina.
- **Interfejs igre.** Ako je brzinomer već na slici, kartica misli da je nacrtan na travi iza njega i povuče ga zajedno sa njom. Zato dobre igre dodaju interfejs **posle** generisanja.

Što je više pravih frejmova, sve se manje pomeri između njih i greške su manje. Uporedi 15 i 60 FPS-a u demou.

### Gde je tu veštačka inteligencija

DLSS se ne oslanja samo na vektore iz igre. Uporedi i same slike i u njima traži pokret (_optical flow_), pa ume da prati i senke i odsjaje. Zatim **neuronska mreža** odlučuje kojim podacima da veruje. I FSR 3 koristi optical flow, ali sa ručno napisanim pravilima, dok novije verzije FSR-a i XeSS takođe koriste mrežu.

### Zašto odziv nije brži

Frejm između može da se napravi tek kad postoje **oba** prava. Zato kartica završi novi frejm, ali ga ne prikaže odmah: prvo idu generisani, pa tek onda on. Pogledaj kose linije u demou: uz generisanje su duže.

| 30 pravih FPS | Prikazano | Kašnjenje u demou |
| ------------- | --------- | ----------------- |
| Isključeno    | 30 FPS    | 33 ms             |
| 2x            | 60 FPS    | 50 ms             |
| 4x            | 120 FPS   | 58 ms             |
| Pravih 60 FPS | 60 FPS    | 17 ms             |

Generisani frejmovi uz to ne znaju ništa o tvom poslednjem potezu. Ako pritisneš kočnicu, oni i dalje prikazuju staru putanju. Zato 60 generisanih FPS-a izgleda kao 60, ali se oseća kao 30 ili malo gore.

Da bi nadoknadile deo kašnjenja, igre uz generisanje uključe i **NVIDIA Reflex**, **AMD Anti-Lag 2** ili **Intel XeLL**. Oni ne daju frejmovima da čekaju u redu, a rade i bez generisanja frejmova.

### U igri ili u drajveru

Postoji i verzija koja radi u svakoj igri, iz drajvera ili posebnog programa: **AFMF** (AMD), **Smooth Motion** (NVIDIA) i **Lossless Scaling**. Oni od igre ne dobijaju ni vektore kretanja ni odvojen interfejs. Imaju samo gotovu sliku, pa više greše. Ako igra ima svoju opciju, koristi nju.

### O ovom demou

Frejmovi u demou se zaista generišu na tvojoj grafičkoj kartici, od dva nacrtana frejma i njihovih vektora kretanja. To je **naša pojednostavljena verzija**, bez optical flow-a i bez veštačke inteligencije, pa senka i točkovi izgledaju gore nego u DLSS-u ili FSR-u. Prikaz _Greške_ dodatno nacrta pravi frejm za taj trenutak i uporedi ih, što igra ne može.

Kašnjenje je izračunato, a ne izmereno. Demo ne računa ni vreme koje odlazi na samo generisanje.

## Cena u performansama

Generisani frejm je mnogo jeftiniji od pravog, ali nije besplatan. Kartica na svaki potroši nekoliko milisekundi ili manje, a to vreme oduzme igri. Zato od 60 FPS-a često bude oko 100 do 110, a ne 120, jer broj **pravih** frejmova malo padne, na 50 ili 55. Zbog toga poraste i kašnjenje.

- **Ako je procesor usko grlo**, generisanje frejmova najviše pomaže: kartica ima slobodnog vremena, a procesor ne učestvuje u generisanim frejmovima.
- **Ako je grafička kartica već na 100%**, dobitak je manji. Prvo uključi upscaling.
- Zauzme nekoliko stotina megabajta **video memorije**. Ako je memorija već puna, igra može da počne da secka.

## Kada ga koristiti

- **Prvo obezbedi bar 60 pravih FPS-a**, pomoću upscalinga ili nižih podešavanja. Ispod toga su greške veće, a kašnjenje neprijatno. Generisanje frejmova čini dobru igru glatkijom, ali ne spasava sporu.
- **Potreban ti je brz ekran.** Na ekranu od 60 Hz dodatni frejmovi nemaju gde da se prikažu. 2x ima smisla od 120 Hz, a 4x od 240 Hz.
- **U sporijim igrama za jednog igrača** je odlična opcija, naročito uz ray tracing.
- **U takmičarskim igrama** ga ostavi isključenog. Tu je odziv važniji od glatkoće.
- **Uz kontroler** se kašnjenje manje oseća nego uz miš.
- **Uključi Reflex ili Anti-Lag** ako igra to ne uradi sama.
- **Kad porediš FPS**, proveri da li su uračunati generisani frejmovi. 120 FPS-a sa generisanjem nije isto što i 120 pravih.
