## Šta je to

Mnoge igre pri prvom pokretanju prikažu crn ekran sa logom i kažu: „Pomeraj klizač dok logo ne bude jedva vidljiv.” To traže zato što je svaki ekran drugačiji, a i svetlo u svakoj sobi. Scena koja je umetniku u studiju tajanstveno mračna na tvom monitoru može da bude samo crn pravougaonik.

Klizač se obično zove **Brightness** (osvetljenost) ili **Gamma** (gama), a imena se često mešaju: ono što u igri piše kao Brightness skoro uvek je gama. Razlika je važna, jer slici ne rade isto. Neke igre nude i **Contrast** (kontrast).

## Kako radi

Svaki piksel ima ton između 0 (crno) i 1 (belo). Ova podešavanja menjaju taj broj neposredno pre nego što slika ode na monitor. To pokazuje grafikon u demou: dole je ton koji je igra nacrtala, a sa leve strane ono u šta se pretvori. Isprekidana linija znači „bez promene”.

### Gama

Gama diže ton na stepen. Crna (0) i bela (1) ostaju gde jesu, a pomera se sve **između**. Sa većom gamom linija se savije nagore i najviše posvetle tamni tonovi: vidiš šta je u senci, a nebo ne izgori.

Ime potiče od starih monitora sa katodnom cevi. Kada im pošalješ pola signala, nisu davali pola svetlosti nego samo oko petine, jer je svetlost pratila signal na stepen od oko **2,2**. Od tada se slike čuvaju tako da to uzmu u obzir. Ispalo je i korisno, jer oko mnogo bolje razlikuje tamne tonove nego svetle, pa od 256 nivoa više njih pripadne tamnim.

U demou 1 znači „bez promene”, a veći broj je svetlije. Neke igre umesto toga prikazuju vrednost monitora, obično 2,2, i tamo veći broj može da znači **tamniju** sliku. Najbolje je da veruješ svojim očima.

### Osvetljenost

Prava osvetljenost svakom tonu dodaje isto, pa se cela linija pomera gore ili dole. Crna više nije crna nego siva, a najsvetliji tonovi udare u plafon: sve što bi prešlo 1 postane ista bela, pa oblaci na izlazu nestanu. To se zove **clipping** (odsecanje). U suprotnom smeru se isto desi tamnim tonovima, koji se pretvore u jednoličnu crnu.

### Kontrast

Kontrast udaljava tonove od sredine: tamni postanu tamniji, a svetli svetliji. Malo kontrasta oživi sliku, a mnogo odseče oba kraja. Manje od 100% sve učini sivim i ravnim.

Brojevi ispod opcija pokazuju koliko je piksela izgubljeno na svakom kraju. Detalj koji je završio u čistoj crnoj ili čistoj beloj posle više ništa ne može da vrati, pa ni monitor.

### Zašto je važna soba

Ekran ne može da prikaže ništa tamnije od svetlosti koja se odbija od njega. U mračnoj sobi crna je stvarno crna. Ako sunce obasjava ekran, odsjaj prekrije najtamnije tonove, a sa njima i sve što se krije u senci. Izaberi „Sunčana” u demou i probaj da nađeš sva tri stražara. Zato je podešavanje koje je noću savršeno danju previše mračno.

### Kako radi kalibracija

Logo je nacrtan tonom koji je tek malo svetliji od crne. Ako ga ne vidiš, tvoj ekran i soba gutaju tamne tonove, pa treba pojačati gamu. Ako ga vidiš jasno, senke su presvetle i igra gubi atmosferu. „Jedva vidljiv” je tačka u kojoj se ništa ne gubi, a crna je i dalje crna.

## Cena performansi

Nikakva. To je sitan račun za svaki piksel, koji igra ionako radi kada sprema sliku za ekran. Nijedno podešavanje ovde ne menja broj frejmova.

Jedina cena je kvalitet, i to samo ako preteraš. Običan ekran ima 256 nivoa po boji, pa na jako posvetljenim tamnim delovima mogu da se vide pruge (**banding**), jer je nekoliko nivoa razvučeno na širok raspon.

## Kada ga koristiti

- **Prvo podesi monitor**, pa tek onda igru. Ako je sam monitor loše podešen, svaka igra će izgledati pogrešno.
- **Kalibraciju uradi u doba dana i pri svetlu u kom obično igraš**, i ponovi je ako se soba promeni.
- **Ako je previše mračno, pojačaj gamu**, a ne osvetljenost. Videćeš šta je u senci, a crna se neće pretvoriti u sivu.
- **U takmičarskim igrama** mnogi igrači pojačaju gamu više nego što je umetnik hteo, da niko ne može da se sakrije u mraku. Izgleda lošije, ali pomaže.
- **U horor igrama** odoli iskušenju. Mrak je deo igre, a sa velikom gamom strašan podrum postane siv hodnik.
- **Ako je uključen HDR**, ova podešavanja često ne važe, a igra za HDR ima posebna.
