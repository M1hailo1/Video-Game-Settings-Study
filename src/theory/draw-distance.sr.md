## Šta je to

Igra ne može da nacrta ceo svet u punom kvalitetu odjednom. Zato pravi dva kompromisa:

- **Daljina prikaza** (draw distance): dokle se predmeti uopšte crtaju.
- **Nivo detalja** (level of detail, LOD): koliko daleko se koriste finiji modeli, pre nego što ih zamene uprošćeni.

Mnoge igre oba kompromisa kriju iza jednog podešavanja. U demou su odvojeni, pa možeš da vidiš šta koji radi.

## Kako radi

### Isti predmet u više verzija

Svaki model postoji u nekoliko verzija. Najfinija je **LOD 0**, a svaka sledeća ima manje trouglova. Hrast u demou kreće od skoro 1500 trouglova, a završi na samo dva.

Razlog je jednostavan: drvo udaljeno pola kilometra zauzima nekoliko piksela. Hiljadu trouglova na tom mestu niko ne bi video, a kartica bi ih svejedno obradila.

Izaberi prikaz „Nivoi“, pa menjaj klizač za detalje. Onda uključi „Mrežu“ i dvogledom pogledaj daleku šumu.

### Drvo koje je samo slika

Najprostija verzija drveta je ravna slika koja se uvek okreće prema tebi (**billboard** ili **impostor**). Demo je napravi tako što slika svoj najfiniji model sa strane. Iz daljine se prevara teško primeti, a odozgo je lakše, jer je slika snimljena samo sa strane.

### Šta se uopšte ne crta

Pre crtanja igra izbaci sve što ne može da se vidi:

- **Van pogleda:** ono što je iza tebe ili sa strane (frustum culling). Na maloj mapi se vidi da su obojene samo tačke unutar belog isečka.
- **Predaleko:** ono što je iza daljine prikaza. Mali predmeti nestaju ranije: bale sena u demou nestanu na manje od pola daljine na kojoj nestaje drveće.
- **Zaklonjeno:** ono što je iza zgrade ili brda (occlusion culling). Demo ovo ne radi, ali mnoge igre rade.

Zamak se crta uvek. I igre često prave izuzetak za **orijentire**, da bi igrač znao kuda ide.

### Iskakanje i kako se skriva

Kada predmet pređe granicu, on se odjednom pojavi ili promeni oblik. To se zove **iskakanje** (pop-in). Dva česta trika ga ublažavaju:

- **Pretapanje:** kratko se crtaju obe verzije, a pikseli se dele između njih. Izbliza se tada vidi sitan tačkast šablon.
- **Magla:** boja daljine sakrije ivicu. Starije igre su zbog toga često bile neobično maglovite.

## Kako se zove u igrama

- **Draw Distance**, **View Distance** ili **Render Distance** je daljina prikaza.
- **Level of Detail**, **LOD Quality**, **Object Detail** ili **World Detail** je nivo detalja.
- **Foliage Distance** i **Grass Distance** su isto to, samo za rastinje i travu.
- **Nanite** iz Unreal Engine-a 5 deli modele na male grupe trouglova i sam bira detalje za svaku grupu. Zato nema naglih zamena celog modela.

## Cena performansi

- **Procesor:** srednja do visoka. Za svaki predmet mora da se proveri da li se vidi i da se pripremi njegovo crtanje. Zato ovo podešavanje često opterećuje procesor više nego većina grafičkih opcija.
- **Grafička kartica:** srednja. Više trouglova i više predmeta, a naročito više senki.
- **Memorija:** finiji modeli i njihove teksture moraju ranije da se učitaju.

Broj trouglova u panelu pokazuje koliko se uštedi. Red „Bez uprošćavanja“ računa iste predmete kao da su svi LOD 0.

## Kada ga koristiti

- **U igrama sa otvorenim svetom** daljina prikaza menja utisak više od mnogih drugih podešavanja. Podigni je koliko možeš.
- **Ako frejmovi padaju kada gledaš ka gradu,** a na smanjenu rezoluciju se ništa ne promeni, kriv je verovatno procesor. Tada spusti baš ovo.
- **U takmičarskim igrama** proveri šta tačno menja. Igre obično crtaju igrače na istoj daljini za sve, ali trava i sitni predmeti mogu da nestanu, pa protivnika lakše vidiš.
- **Ako igraš na malom ekranu ili u nižoj rezoluciji,** srednji nivo je često dovoljan, jer se sitni detalji u daljini i ne vide.
