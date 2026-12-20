## Šta je to

Ovo podešavanje određuje kako igra deli ekran sa svim ostalim na računaru. Skoro svaka igra za PC nudi iste tri opcije:

- **U prozoru** (Windowed). Igra je običan prozor sa naslovnom trakom. Možeš da ga pomeraš, a oko njega se vidi radna površina.
- **Bez okvira** (Borderless, negde i Borderless Windowed ili Windowed Fullscreen). I dalje je prozor, ali bez okvira i tačno veličine ekrana. Izgleda kao ceo ekran.
- **Ceo ekran** (Fullscreen ili Exclusive Fullscreen). Igra preuzima ceo monitor, a Windows se skloni.

Poslednje dve na snimku ekrana izgledaju isto. Razliku primetiš tek kada pritisneš **Alt + Tab**, kada stigne poruka ili kada igraš nešto gde je važna svaka milisekunda. Konzole nemaju ovo podešavanje, jer tamo igra uvek ima ceo ekran za sebe.

## Kako radi

### Ko šalje sliku na monitor

Windows obično ne dozvoljava programima da crtaju direktno na ekran. Svaki prozor nacrta svoju sliku, a deo Windowsa koji se zove **kompozitor** (Desktop Window Manager, DWM) sve ih složi u jednu, zajedno sa trakom zadataka, senkama i obaveštenjima, i pošalje je na monitor.

- **U prozoru:** igra prolazi kroz kompozitor kao i svaki drugi prozor. Gotov frejm čeka sledeći put kada Windows slaže sliku, što može da doda kašnjenje do otprilike jednog osvežavanja. Na monitoru od 60 Hz to je do 16,7 ms, a na 144 Hz do 7 ms.
- **Ceo ekran:** kompozitor se preskače. Frejm iz igre ide pravo na monitor, pa je ovo najkraći put.
- **Bez okvira:** nekada je i ovaj režim išao kroz kompozitor. Od Windowsa 10, kada ništa nije preko igre, Windows može da propusti njene frejmove direktno (to se zove **independent flip**). Čim nešto prekrije igru, na primer poruka ili drugi prozor, vraća se na običan put.

### Zašto je Alt + Tab spor preko celog ekrana

U ekskluzivnom režimu igra može da promeni i **rezoluciju** i osvežavanje monitora. Kada izađeš iz igre, sve to mora da se vrati na vrednosti radne površine, a monitoru treba trenutak da se prilagodi. To je crn ekran koji vidiš u demou. Mnoge igre se tada i pauziraju, a starije su u tom trenutku umele i da puknu.

U druga dva režima ništa ne mora da se preda. Drugi prozor samo dođe napred, a igra nastavi da radi iza njega.

### Šta se dešava sa rezolucijom

- **U prozoru:** rezolucija je isto što i veličina prozora. Niža rezolucija znači manji prozor, a ne mutniju sliku.
- **Ceo ekran:** monitor ili grafička kartica razvuče nižu rezoluciju preko celog ekrana.
- **Bez okvira:** prozor je uvek veličine ekrana. Neke igre crtaju u nižoj rezoluciji pa same razvuku sliku, a druge zaključaju rezoluciju na onu sa radne površine i umesto nje nude skalu renderovanja ili upscaling.

### Danas je granica nejasna

Igre koje koriste **DirectX 12** uopšte nemaju stari ekskluzivni režim: njihov „Fullscreen” je u stvari prozor bez okvira sa direktnim putem. Nešto slično Windows radi i sa mnogim starijim igrama, preko **optimizacija za ceo ekran** (fullscreen optimizations). Zato se u novijim igrama iz „Fullscreen” režima često izlazi odmah, bez crnog ekrana.

Na isti način radi i dugme na dnu panela koje ovaj demo prikaže preko celog tvog ekrana. Pregledači ne mogu da preuzmu monitor, pa otvore prozor bez okvira.

## Cena performansi

Broj frejmova je skoro isti u sva tri režima. Bez okvira i u prozoru troši se malo više video memorije i snage, jer se i radna površina i dalje crta, ali je to na običnom računaru razlika od oko jedan procenat ili manje.

Prava razlika je u **kašnjenju unosa**, i najveća je u prozoru: do otprilike jednog osvežavanja. Windows 11 ima opciju **Optimizations for windowed games**, koja i igrama u prozoru daje direktan put, i tada razlika uglavnom nestane.

Pripazi na još nešto: ako imaš dva monitora sa različitim osvežavanjem, video na drugom ponekad može da izazove seckanje igre koja nije preko celog ekrana. U starijim verzijama Windowsa to je bilo često, a danas je retko.

## Kada ga koristiti

- **Bez okvira** je najbolji izbor za većinu ljudi: izgleda kao ceo ekran, Alt + Tab je trenutan, a na novijim verzijama Windowsa je otprilike jednako brz.
- **Ceo ekran** za takmičarske igre, za starije igre (DirectX 9 i 11) i kada hoćeš da smanjiš rezoluciju, a da slika ostane preko celog ekrana.
- **U prozoru** kada hoćeš da istovremeno gledaš nešto drugo, kao što su vodič ili čet, ili kada igra ima problem da se pokrene preko celog ekrana.
- **Ako igra secka ili sporo reaguje** bez okvira, prvo probaj ceo ekran. Ne košta ništa, a možeš odmah da se vratiš.
- **Ako ti G-Sync ili FreeSync ne radi**, proveri da li je uključen i za igre u prozoru, ili koristi ceo ekran.
- **Alt + Enter** u mnogim igrama prebacuje između prozora i celog ekrana, čak i kada ne možeš da dođeš do menija.
