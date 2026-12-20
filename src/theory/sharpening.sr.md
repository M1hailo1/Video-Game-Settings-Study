## Šta je to

Moderne igre često izgledaju malo mekano. Anti-aliasing koji meša više frejmova (TAA) razmaže sitne detalje, a upscaling crta igru u manjoj rezoluciji pa je razvuče. **Izoštravanje** pokušava da vrati oštrinu: ivice postanu jasnije, a tekst, lišće i cigle se više ističu.

Važno je znati šta ne može. Izoštravanje ne vraća detalje koji su izgubljeni. Ono samo povećava razlike između susednih piksela, a oko to vidi kao oštriju sliku. Ako su se slova na tabli stopila u sivu mrlju, dobićeš mrlju sa većim kontrastom.

U meniju se zove **Sharpening** ili **Sharpness**, najčešće kao klizač od 0 do 100. Možeš da naiđeš i na **FidelityFX CAS**, na izoštravanje u opcijama za DLSS i FSR, ili na ono u drajveru grafičke kartice, koje radi u svakoj igri.

## Kako radi

To je **post-processing efekat** koji svaki piksel poredi sa susedima. Ako je svetliji od njih, postane još svetliji, a ako je tamniji, postane još tamniji. Gde su svi pikseli isti, ništa se ne dešava.

### Obično izoštravanje

Klasičan recept ima čudno ime, **unsharp mask** („neoštra maska”), jer do oštrije slike dolazi pomoću zamućene:

1. Izračuna se malo zamućena verzija: za svaki piksel prosek njega i 8 piksela oko njega.
2. Ona se oduzme od originala. Ostane baš ono što je zamućenje uništilo: ivice i sitni detalji.
3. Ta razlika se doda nazad na original, pomnožena **jačinom**.

Prikaz „Samo promena” u demou pokazuje tu razliku: sivo je tamo gde se ništa ne menja, a svetliji i tamniji pikseli su oni koje izoštravanje menja.

Problem je što jake ivice pojačava isto kao i slabe, iako im to ne treba. Oko njih se pojave svetle i tamne konture, takozvani **oreoli** (na engleskom **halo** ili **ringing**). Izaberi „Obično” i „Visoko” i pogledaj slova pod lupom.

### Prilagodljivo izoštravanje

**CAS** (Contrast Adaptive Sharpening), koji je AMD objavio 2019. da svi mogu da ga koriste, prvo proveri kolika je razlika oko piksela već sada. Za svaki piksel nađe najtamnijeg i najsvetlijeg suseda i izračuna koliko je mesta ostalo do crne i bele:

- Gde je kontrast slab, kao na ciglama ili tkanini, ima dosta mesta, pa izoštrava jako.
- Na jakoj ivici, kao što su crna slova na belom papiru, mesta skoro da nema, pa je jedva dira.

Tako bledi detalji dođu do izražaja, a ivice ostanu bez oreola. U verziji iz demoa treba mu samo 5 čitanja po pikselu, manje nego običnom izoštravanju. Ovaj ili sličan način koristi većina današnjih igara.

## Cena performansi

Veoma mala. To je jedan prolaz preko ekrana sa 5 do 9 čitanja po pikselu, bez značajne dodatne memorije. Na svakoj novijoj grafičkoj kartici to je mali delić milisekunde.

Zato je izoštravanje tako popularno uz **upscaling**: crtanje na 67% rezolucije po svakoj strani znači manje od polovine piksela, a izoštravanje skoro besplatno vrati deo utiska oštrine. U demou stavi početnu sliku na 67% i uporedi je sa 100%.

Ima i neželjenih posledica. Izoštrava sve, pa i šum, filmsko zrno i nazubljene ivice, zbog čega loša slika može da postane još nemirnija, naročito u pokretu.

## Kada ga koristiti

- **Uz upscaling ili TAA** uključi ga na nisku ili srednju vrednost. Za to je i napravljeno.
- **U punoj rezoluciji bez TAA** uglavnom ti ne treba, slika je već oštra.
- **Pazi na oreole.** Ako vidiš svetle konture oko tamnih stvari, ili ako lišće i trava trepere dok hodaš, smanji ga.
- **Ne izoštravaj dvaput.** Ako sliku izoštravaju i igra, i upscaler, i drajver grafičke kartice, rezultat izgleda grubo. Ostavi samo jedno.
- **U takmičarskim igrama** ga mnogi igrači pojačaju, jer se udaljeni protivnici bolje izdvajaju od pozadine.
- **Uz filmsko zrno** je bolje da izabereš jedno od ta dva, jer izoštravanje pojačava šum ako radi posle zrna.
