## Šta je to

U čistom vazduhu svetlost vidiš tek kada u nešto udari. Kada u vazduhu ima magle, dima ili prašine, deo svetlosti se usput odbije od sitnih čestica i stigne do tvog oka. Tada vidiš i sam **snop**: farove u magli ili sunce kroz prozor prašnjave sobe.

**Volumetrijsko osvetljenje** računa tu svetlost u vazduhu. Zove se tako jer se ne osvetljavaju samo površine, već i zapremina (volumen) između njih.

## Kako radi

### Obična magla

Najstariji način gleda samo udaljenost: što je nešto dalje, to je više obojeno maglom. Skoro je besplatan i odličan za sakrivanje daljine. Ali takva magla ne zna gde su svetla, pa u njoj nema snopova. Uporedi „Obična magla“ i „Visoko“ i gledaj lampu.

### Korak po korak

Za volumetrijsku maglu igra kroz svaki piksel pusti zrak i ide po njemu od kamere do prve površine. To se zove **ray marching**. U svakoj tački na tom putu pita:

1. Koliko je magla ovde gusta?
2. Koja svetla stižu dovde, a koja nešto zaklanja?
3. Koliko te svetlosti ide baš prema kameri?

Zbir svih tačaka je svetlo koje je magla uhvatila. Magla istovremeno i **zaklanja** ono što je iza nje, pa daleke stvari blede.

### Senke u vazduhu

Drugo pitanje je razlog što snopovi izgledaju stvarno. Odgovor se čita iz **mape senki**, iste one koja pravi senke na podu. Zato stubovi i noćnik ostavljaju tamne pruge kroz osvetljenu maglu. Mesečina u demou se vidi kao snop samo zato što prolazi između kuća i kroz skelu.

### Rasipanje unapred

Kapljice magle ne rasipaju svetlost jednako na sve strane. Najveći deo nastavi skoro istim pravcem. Zato farovi u magli zaslepljuju kada idu ka tebi, a snop tvoje lampe je mnogo slabiji. Povećaj „Rasipanje unapred“, pa okreni kameru prema farovima i od njih.

### Pruge, šum i blur

Ako ima malo koraka, svi pikseli proveravaju iste udaljenosti i u magli se vide **pruge**. Izaberi 8 koraka i skrivanje pruga „Ništa“.

Trik je da svaki piksel krene sa malo drugog mesta. Pruge se tada pretvore u **šum**, a šum se lako ukloni uprosečavanjem sa susednim pikselima. Uprosečavaju se samo pikseli na sličnoj udaljenosti, da se magla ne razlije preko ivica. Mnoge igre dodatno koriste i prethodne frejmove, pa magla ponekad ostavlja trag iza brzog svetla.

### Manja rezolucija

Magla nema oštre detalje, pa se obično računa u polovini ili četvrtini rezolucije i zatim uveća. Na pola širine i pola visine ima četiri puta manje piksela, pa i četiri puta manje posla. Cena se vidi na tankim predmetima ispred snopa.

## Kako se zove u igrama

- **Volumetric Lighting**, **Volumetric Fog** ili samo **Volumetrics** su najčešći nazivi.
- **God Rays** i **Light Shafts** su obično sunčevi snopovi. U starijim igrama to je često samo efekat na slici: svetli pikseli se razmažu od sunca ka ivicama. Čim sunce izađe iz kadra, snopovi nestanu.
- **Froksel magla** (froxel) je način koji koriste mnogi moderni endžini. Prostor ispred kamere se podeli na 3D mrežu, svetlo se izračuna jednom za svaku kockicu, a pikseli zatim samo čitaju mrežu.

## Cena performansi

Srednja do visoka na grafičkoj kartici. Zavisi od:

- **broja koraka:** duplo više koraka je duplo više posla
- **rezolucije magle:** zato je ona glavna razlika između nivoa kvaliteta
- **broja svetala sa senkama:** svako se proverava u svakoj tački

U demou „Nisko“ proverava šesnaest puta manje tačaka od „Visoko“. Broj tačaka po frejmu piše na dnu panela.

## Kada ga koristiti

- **U horor igrama i igrama sa puno atmosfere** ostavi ga uključenog. Magla i svetlo su tu deo priče.
- **Ako ti fali frejmova,** spusti ga na nisko ili srednje pre nego što ga isključiš. Snopovi ostaju, a štediš najveći deo cene.
- **U takmičarskim igrama** izaberi najniži nivo: snopovi i dim mogu da sakriju protivnika. Neke igre zato maglu ne daju da se potpuno isključi, da niko ne bi imao prednost.
- **Ako vidiš zrnca ili treperenje u magli,** to je posledica malog broja koraka. Viši nivo to ublažava.
