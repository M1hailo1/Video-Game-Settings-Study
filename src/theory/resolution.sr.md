## Šta je to

Tvoj ekran je mreža sitnih tačaka koje se zovu **pikseli**. Monitor od 1920×1080 (Full HD) ih ima oko 2 miliona, a 3840×2160 (4K) preko 8 miliona. Za svaki frejm igra mora da izračuna boju svakog od njih.

**Rezolucija** je veličina slike koju igra šalje na ekran. **Render scale** (još se zove _resolution scale_ ili _3D rezolucija_) omogućava igri da 3D svet nacrta u drugačijoj veličini, obično zadatoj u procentima:

- **100%**: svet se crta u rezoluciji samog ekrana (_nativnoj_). Jedan nacrtan piksel za svaki piksel ekrana.
- **Ispod 100%**: svet se crta manji, pa se razvlači preko celog ekrana. Na 50% i 1080p ekranu igra crta samo 960×540.
- **Iznad 100%**: svet se crta veći od ekrana, pa se smanjuje. To se zove **supersampling**.

Većina igara meni i HUD crta u nativnoj rezoluciji, pa tekst ostaje čitljiv i kad je 3D svet mutan.

## Kako radi

Crtanje frejma ima dva velika dela: obradu oblika objekata (geometrija) i bojenje svakog piksela koji oni pokrivaju (senčenje, eng. _shading_). Senčenje je obično najskuplje, jer se osvetljenje, senke i teksture računaju **za svaki piksel**.

Kad se render scale smanji, grafička kartica ima manje piksela da oboji. Gotova mala slika se zatim **uvećava** (_upscaling_) do veličine ekrana. Najjednostavniji način je da se susedni pikseli stope (_bilinearno filtriranje_, opcija „Glatko" u demou), što izgleda mekano. Druga osnovna opcija je da se svaki piksel samo uveća („Oštro"), što čuva oštre ivice ali izgleda kockasto. Sitni detalji mogu potpuno da nestanu: u demou prvi nestaju donji redovi tablice za vid i tanki kablovi ispod plafona.

Supersampling radi suprotno. Grafička kartica nacrta, na primer, 4 piksela za svaki piksel ekrana i uzme njihov prosek. Ivice i tanke linije postaju veoma glatke, pa je to jedan od najstarijih i najlepših oblika anti-aliasinga.

Moderni upscaleri kao što su **DLSS**, **FSR** i **XeSS** su mnogo pametnija verzija uvećavanja. Koriste podatke iz prethodnih frejmova (a neki i veštačku inteligenciju) da vrate detalje, pa render scale od 67% može da izgleda skoro kao nativna rezolucija. Oni će kasnije dobiti svoju stranicu.

## Cena u performansama

Broj piksela raste sa **kvadratom** procenta, jer se menjaju i širina i visina:

| Render scale | Piksela za crtanje |
| ------------ | ------------------ |
| 50%          | 25%                |
| 75%          | oko 56%            |
| 100%         | 100%               |
| 150%         | 225%               |
| 200%         | 400%               |

Dakle, 50% znači samo četvrtinu posla, a 200% četiri puta više. U praksi se FPS ne menja baš toliko, jer deo posla (geometrija, logika igre, procesor) ne zavisi od broja piksela. Ipak, render scale je obično **podešavanje koje najviše utiče na FPS**.

Ako smanjiš render scale, a FPS se skoro ne promeni, grafička kartica nije usko grlo: igru koči procesor (CPU), pa ni ostala podešavanja neće mnogo pomoći.

## Kada ga koristiti

- **Smanji ga** kad igra radi presporo, a ništa drugo ne pomaže. Probaj prvo 75-85%: na ekranu visoke rezolucije zamućenje se često jedva primećuje.
- **Radije koristi upscaler** (DLSS / FSR / XeSS) nego običan nizak render scale, ako ga igra ima. Ubrzanje je slično, a slika mnogo lepša.
- **Podigni ga iznad 100%** ako tvoja grafička ima snage viška, na primer u starijim igrama. Uklanja nazubljene ivice i treperenje bolje od većine anti-aliasing opcija.
- **Ostavi izlaznu rezoluciju nativnom.** Ako samu igru staviš na manju rezoluciju od monitora, monitor razvlači sliku, što često izgleda gore od smanjenog render scale-a, jer se zamute i meniji i tekst.
