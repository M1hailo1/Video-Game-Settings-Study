## Šta je to

**HDR** (High Dynamic Range, visok dinamički raspon) je slika sa mnogo većom razlikom između najtamnijeg i najsvetlijeg dela. Sunce, eksplozija ili neonska reklama mogu stvarno da budu svetliji od belog zida, umesto da sve što je svetlo završi kao ista bela. Obična slika na koju smo navikli zove se **SDR** (Standard Dynamic Range).

HDR nije samo opcija u igri. Mora da ga podržava ceo lanac: igra, operativni sistem, kabl i pre svega **ekran**. Ako ekran nije dovoljno dobar, HDR može da izgleda lošije nego kada je isključen.

## Kako radi

### Niti

Svetlina ekrana se meri u **nitima** (kandelama po kvadratnom metru). Običan monitor obično dostiže od 250 do 400 nita, a najsvetliji delovi dobrog HDR ekrana 1000 i više. Stvaran svet ide mnogo dalje: oblak obasjan suncem ima oko 10.000 nita, a sunce preko milijardu.

SDR ne govori koliko nita nešto treba da ima. Šalje samo broj od 0 do 255, gde 255 znači „najbelje što ekran može”. HDR obično koristi krivu koja se zove **PQ**, gde svaki broj znači tačan broj nita, sve do 10.000.

### Tone mapping

Igra unutar sebe računa svetlost sa ogromnim razlikama, čak i kada je HDR isključen. Pre prikaza mora to da sabije u ono što ekran može, i to se zove **tone mapping** (mapiranje tonova).

Kod SDR-a ima jako malo mesta, pa se sve što je svetlo zgura blizu bele. U demou zato nestanu oblici oblaka oko sunca, a neonske reklame izblede, jer je svaka boja već blizu svog maksimuma. Kod HDR-a ima više mesta pri vrhu, pa igra mora da sabije samo najsvetlije delove.

Što tvoj ekran može manje, to sabijanje mora ranije da počne. Zato igre traže **maksimalnu svetlinu** (peak brightness) tvog ekrana. Ako uneseš previše, najsvetliji delovi se pretvore u jednoličnu belu fleku. Ako uneseš premalo, bacaš ono što si platio.

### Paper white

**Paper white** (bela papira) je svetlina obične bele površine, kao što je list papira, a obično i interfejsa. Za većinu soba odgovara oko 200 nita. Ako je previsoka, meniji bleše, a sunce se više ne izdvaja od njih. U nekim igrama ovaj klizač menja samo interfejs, kao u našem demou, a u drugima posvetli celu sliku.

### Više boja i više nivoa

Uz HDR obično idu još dve stvari:

- **Širi raspon boja.** Crvena, zelena i plava mogu da budu zasićenije od običnih (sRGB).
- **10 bita po boji** umesto 8, dakle 1024 nivoa umesto 256. Bez toga bi se na nebu videle pruge, jer bi isti broj nivoa morao da pokrije mnogo širi raspon.

U našem demou ne možeš da vidiš nijednu od njih, jer on prikazuje običnu sliku.

### HDR10, HDR10+ i Dolby Vision

To su formati u kojima se slika šalje. **HDR10** je osnovni i podržava ga skoro sve. **HDR10+** i **Dolby Vision** šalju i podatke o svakoj sceni, pa ekran može bolje da se prilagodi.

### Zašto HDR nekad izgleda loše

Na jeftinim monitorima često piše „HDR” samo zato što primaju signal. Oznaka **DisplayHDR 400** ne traži da pozadinsko osvetljenje bude podeljeno na zone, pa kada sunce treba da zasija, posvetli ceo ekran i crna postane siva. Za pravi HDR treba **OLED**, gde svaki piksel svetli sam za sebe, ili ekran sa mnogo zona osvetljenja (**Mini LED**).

### O ovom demou

Obična slika na sajtu ne može da prikaže pravi HDR na SDR ekranu, pa je ovo **simulacija**. Bela na tvom ekranu ovde predstavlja 2000 nita, pa je sve prikazano tamnije nego što stvarno jeste, a SDR bela izgleda svetlosivo. Odnosi između opcija računaju se isto kao u igri. Uključi mapu svetline da vidiš koliko nita ima svaki deo.

## Cena performansi

Vrlo mala. Igra ionako računa svetlost u visokom rasponu, pa se menja samo poslednji korak. Konačna slika može da zauzme malo više memorije. Razlika je obično premala da bi se primetila.

Malo više može da košta **pretvaranje** SDR igre u HDR, naročito ono koje koristi veštačku inteligenciju, kao RTX HDR. Auto HDR u Windowsu je jeftiniji.

## Kada ga koristiti

- **Ako imaš OLED, Mini LED ili televizor sa dobrim HDR-om**, uključi ga. To je jedno od najvećih poboljšanja slike koje skoro da ne utiče na performanse.
- **Ako na monitoru samo piše „HDR” ili DisplayHDR 400**, uporedi oba. Tu SDR često izgleda bolje.
- **Prvo uključi HDR u Windowsu**, pa onda u igri. Mnoge igre inače ne ponude tu opciju.
- **Uradi kalibraciju.** Za Windows postoji besplatna aplikacija Windows HDR Calibration, a mnoge igre imaju i svoj ekran za to. Unesi stvarnu maksimalnu svetlinu svog ekrana.
- **Ako je slika bleda i siva**, HDR je verovatno uključen samo na jednom mestu, na primer u Windowsu, a ne i u igri.
- **U takmičarskim igrama** mnogi igrači ga ne uključuju, jer žele da slika uvek bude ista i da se tamna mesta lako vide.
