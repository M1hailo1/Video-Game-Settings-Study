## Šta je to

**Dinamički opseg** je razlika između najtiših i najglasnijih zvukova u miksu. Jačina zvuka se meri u **decibelima** (dB), na skali na kojoj svakih 10 dB više zvuči otprilike duplo glasnije. U filmu ili igri miksovanoj za bioskop eksplozija može da bude 30 dB ili više iznad šapata, pa zvuči otprilike osam puta glasnije. Upravo taj kontrast čini da eksplozije deluju ogromno.

To radi samo u pravoj prostoriji. Na dobrim zvučnicima u tihoj sobi oba kraja se jasno čuju. Na zvučnicima televizora, na laptopu ili kasno noću, kad moraš da držiš zvuk tiho, nastaje poznat problem: pojačaš zvuk da bi razumeo dijalog, a sledeća eksplozija je mnogo preglasna. Onda ga utišaš i propustiš sledeću rečenicu.

Podešavanje **Dynamic Range** bira koliko tog kontrasta igra zadržava. Često je to lista preseta, kao **Wide / Medium / Narrow**, **Home Theater / TV / Headphones** ili prekidač **Night Mode**. Televizori, AV risiveri i Windows (**Loudness Equalization**) imaju i svoja slična podešavanja.

## Kako radi

Igra ne čuva nekoliko miksova. Sve svoje zvukove pušta u jedan miks i na kraju ga propušta kroz **kompresor**, koji automatski utišava zvuk kad postane glasan.

1. **Prag** (threshold). Ispod ovog nivoa kompresor ne radi ništa. Tihi zvuci prolaze netaknuti.
2. **Odnos** (ratio). Iznad praga zvuk raste samo za deo iznosa. Kod 4:1 zvuk koji pređe prag za 8 dB izlazi samo 2 dB iznad njega. Kompresor sa veoma velikim odnosom, kao 20:1, zove se **limiter**: skoro ništa ne prolazi preko praga.
3. **Napad i otpuštanje** (attack i release). Koliko brzo kompresor reaguje kad glasan zvuk počne (nekoliko milisekundi) i koliko brzo popusti kad se završi (nekoliko stotina milisekundi). Ako popušta presporo, sve odmah posle eksplozije ostaje pretiho. Ako popušta prebrzo, jačina zvuka čujno „pumpa”.
4. **Dodatno pojačanje** (makeup gain). Pošto su najglasniji delovi sada niži, ceo miks se ponovo pojača. Zbog ovoga šapat postaje glasniji. Glasni delovi ostaju otprilike gde su bili, a tihi im se približe.

U demou grafikon sivom bojom prikazuje nivo pre kompresora, a bojom ono što čuješ. Na **Širokom** su dve linije iste, a razlika između eksplozija i šapata je oko 30 dB. **Srednji** podiže šapat i smanjuje razliku na oko 15 dB, a **Noćni** sabija toliko jako da ostane samo oko 8 dB. Prati kako „Kompresor utišava za” skače pri svakoj eksploziji.

Kompresija ima svoju cenu. Zvuk postaje ravniji: eksplozije gube snagu, a u igri postaje teže proceniti koliko je nešto daleko, jer daleki i bliski zvuk na kraju imaju skoro istu jačinu. Glasniji postaju i tihi šumovi, kao vetar ili zujanje u pozadini.

## Uticaj na performanse

Ne vredi ga pominjati. Kompresor uradi nekoliko računa za svaki uzorak zvuka, a igra ima samo jedan za ceo miks. Čak i slab procesor to radi bez ikakvog merljivog uticaja na broj sličica u sekundi. Ovo podešavanje je samo stvar toga kako želiš da igra zvuči.

## Kada ga koristiti

- **Širok** sa dobrim zvučnicima ili slušalicama, u tihoj sobi, na normalnoj jačini. To je miks kakav su dizajneri zvuka zamislili.
- **Srednji** (često „TV”) na zvučnicima televizora ili laptopa, ili u prostoriji sa malo pozadinske buke.
- **Noćni** kad igraš kasno, moraš da držiš zvuk tiho ili si na bučnom mestu, na primer u vozu. Dobar je izbor i ako ti je dijalog teško da razumeš.
- **Čuvaj sluh.** Ako na Širokom pojačaš zvuk samo da bi čuo dijalog, glasni delovi mogu da dostignu nivo koji vremenom oštećuje sluh, naročito na slušalicama. Umesto toga koristi uži opseg.
- **U takmičarskim igrama** neki igrači koriste uži opseg, da bi tihi koraci bili glasniji, a drugi više vole Širok, jer se lakše proceni koliko je zvuk daleko. Probaj oba.
