## Šta je to

Sve što čuješ u igri spada u nekoliko grupa: **muzika**, **zvučni efekti** (koraci, pucnji, vrata, vreme, čekić na nakovnju) i **dijalog** (glasovi likova). Mnoge igre dodaju još grupa, kao što su **ambijent**, **zvuci interfejsa** ili **glasovni čet**. Podešavanja **Volume Mix** daju svakoj grupi poseban klizač, plus klizač **Master** koji pojačava ili utišava sve zajedno.

Dizajneri zvuka miksuju igru tako da se sve uklapa, ali ne mogu da znaju gde ćeš igrati. Na zvučnicima televizora muzika može da nadjača glasove, u pucačini možda želiš da čuješ korake više od muzike, a neki igrači jednostavno vole tišu muziku. Klizači ti omogućavaju da podesiš odnos za svoju situaciju. Neke igre za ovo nude i presete, kao što su **Balansirano**, **Muzika** ili **Prvo dijalog**.

## Kako radi

Unutar igre svaki zvuk se šalje u **kanal** (bus): zajednički put za sve zvukove jedne vrste, kao klizači na mikseti. Svaki klizač kontroliše jačinu jednog kanala, a kanali se onda spajaju u glavni kanal, čiji klizač kontroliše krajnji rezultat.

1. **Svaki zvuk svira na svom nivou.** Šapat i eksplozija su već međusobno izmiksovani unutar kanala za efekte.
2. **Klizač kanala menja celu grupu.** Kad staviš Muziku na 50%, svaka muzička numera postane tiša za isti iznos, bez diranja dijaloga ili efekata.
3. **Glavni klizač menja sve.** Dolazi posle ostalih, pa menja koliko je igra glasna ukupno, a ne menja odnos između grupa.

**Klizači prate jačinu kakvu čuješ, a ne jačinu signala.** Naše uši jačinu čuju na logaritamskoj skali, koja se meri u **decibelima** (dB). Kad bi klizač na 50% samo prepolovio signal, to bi bilo samo 6 dB tiše, i veći deo puta klizača skoro ništa ne bi radio. Zato igre klizač preslikavaju na krivu. U demou je 50% oko 12 dB tiše, što zvuči otprilike upola tiše, a 0% je potpuna tišina (−∞ dB). Broj pored svakog klizača pokazuje vrednost u dB.

Mnoge igre i **utišavaju** muziku i efekte (ducking): malo ih spuste kad god neki lik govori, a posle ih vrate. Tako dijalog ostaje jasan, a da ti ništa ne diraš.

U demou svaki kanal ima merač, a krug iznad njegovog izvora raste sa njegovim nivoom. Probaj preset Muzika: lauta ispuni trg, a seljanin se teško razume. Prebaci na Dijalog i svaka reč je ponovo jasna.

## Uticaj na performanse

Nikakav. Promena jačine kanala je jedno množenje po uzorku zvuka, najjeftinija stvar koju računar može da uradi sa zvukom. Igra ionako miksuje sve kanale, šta god da klizači kažu. Čak ni potpuno isključivanje kanala ne štedi ništa primetno, jer većina igara nastavlja da pušta zvukove nečujno, da bi bili na pravom mestu kad ih ponovo pojačaš.

## Kada ga koristiti

- **Počni sa dijalogom na 100%**, efektima oko 70 do 80% i muzikom oko 50 do 60%. To je blizu tome kako se miksuju filmovi: glasovi na vrhu, svet odmah ispod njih, a muzika ispod svega.
- **Utišaj muziku u takmičarskim igrama**, ili je isključi. Koraci i punjenje oružja su u kanalu za efekte i govore ti mnogo više od muzike.
- **Pojačaj dijalog ili utišaj muziku** ako često uključuješ titlove zato što ne razumeš likove.
- **Koristi Master da uskladiš igru sa drugim programima**, kao što su glasovni čet ili muzika u pozadini. Za ukupnu jačinu podjednako dobro radi i jačina zvuka na računaru ili slušalicama.
- **Ne stavljaj sve na 100%** da bi igra bila glasnija. Mnoge igre su miksovane da zvuče kako treba sa nekim klizačima nižim, a kad sve pojačaš, glasni trenuci mogu da počnu da krče.
