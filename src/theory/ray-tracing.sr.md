## Šta je to

U stvarnom svetu svetlost krene iz lampe, odbija se po sobi i na kraju stigne do tvog oka. **Ray tracing** (praćenje zraka) radi isto to u igri, samo unazad: prati zrake od kamere ka sceni, proverava šta pogađaju i računa koliko svetlosti tu stiže.

Praćenje samo onih zraka koji završe u tvom oku štedi ogromnu količinu posla, jer većina svetlosti u sobi nikad ne stigne do tebe.

Igre obično ne prate baš sve. Sliku crtaju na klasičan način, a zrake koriste samo tamo gde se klasičan način muči:

- **Senke** koje su oštre blizu predmeta, a mekše što su dalje od njega.
- **Refleksije** koje prikazuju pravu okolinu, pa i ono što je van slike.
- **Odbijena svetlost** (globalno osvetljenje), kad crveni zid oboji pod pored sebe.

Kad zraci računaju celo osvetljenje, to se zove **path tracing** (praćenje putanja).

## Kako radi

Bez ray tracinga igre koriste **rasterizaciju**: svaki predmet je napravljen od trouglova, a grafička kartica brzo izračuna koje piksele pokriva svaki trougao. To je izuzetno brzo, ali trougao u trenutku crtanja ne zna ništa o ostatku scene. Senke, refleksije i odbijena svetlost zavise baš od ostatka scene, pa moraju da se odglume:

| Efekat            | Klasičan trik                     | Po čemu se prepoznaje                                |
| ----------------- | --------------------------------- | ---------------------------------------------------- |
| Senke             | Mapa senki: scena viđena iz lampe | Ivice su svuda jednako oštre                         |
| Refleksije        | Slika sobe napravljena unapred    | Nema stvari koje se kreću i ništa nije na svom mestu |
| Odbijena svetlost | Ista slaba svetlost dodata svuda  | Ćoškovi i donje strane predmeta izgledaju ravno      |

Isključi ray tracing u demou i pogledaj ogledalo na zidu. Ono prikazuje deo te unapred napravljene slike, a ne ono što je stvarno ispred njega. Žuta lopta se u njemu nikad ne pojavi.

Uz ray tracing svaka od ovih stvari dobija svoje zrake:

- **Zrak za senku:** ide od površine do nasumične tačke na lampi. Ako mu nešto stoji na putu, iz te tačke ne stiže svetlost. Velika lampa može da bude delimično zaklonjena, i otud meke ivice. Promeni veličinu lampe u demou da to vidiš.
- **Zrak za refleksiju:** odbija se od sjajne površine i prikazuje ono što pogodi. Na hrapavoj površini zraci se malo raspu, pa je refleksija mutna. Uporedi srebrnu i zlatnu loptu.
- **Odbijeni zrak:** kreće od mat površine u nasumičnom smeru i skuplja svetlost tamo gde padne. U demou se odbija najviše tri puta.

**Šum.** Prava površina prima svetlost iz bezbroj smerova, a igra može da priušti samo nekoliko zraka po pikselu. Svaki piksel dobije malo drugačiji nasumičan odgovor, pa je slika zrnasta. Dvostruko više zraka ne prepolovi zrno: za upola manje šuma potrebno je **četiri puta** više zraka.

**Uklanjanje šuma** (denoiser) to rešava mnogo jeftinije. Svaki frejm se meša sa prethodnima, a zatim se uprosečavaju susedni pikseli koji pripadaju istoj površini. Isključi ga u demou da vidiš šta zraci stvarno daju. Ipak, ima i svoju cenu: treba mu trenutak da sustigne sliku. Senke stvari koje se kreću mogu da kasne, a sitni detalji u refleksijama postaju mekši. DLSS Ray Reconstruction je takvo uklanjanje šuma uz pomoć neuronske mreže.

**Poseban hardver.** Scena u igri ima milione trouglova, pa bi provera zraka sa svakim od njih trajala predugo. Zato se trouglovi pakuju u kutije unutar većih kutija (**BVH**). Ako zrak promaši veliku kutiju, sve u njoj može da se preskoči. Grafičke kartice sa podrškom za ray tracing imaju posebne jedinice baš za to. Demo ih ne koristi, jer pregledači ne daju pristup njima. Snalazi se zato što se soba sastoji od samo 14 jednostavnih oblika.

**Demo** ima tri nivoa, a svaki dodaje nešto na prethodni:

| Nivo         | Za šta koristi zrake                  | Zraka po pikselu (prosek) |
| ------------ | ------------------------------------- | ------------------------- |
| Nisko        | Senke                                 | Oko 1,4                   |
| Visoko       | Senke i refleksije                    | Oko 1,7                   |
| Path tracing | Senke, refleksije i odbijena svetlost | Oko 5                     |

Sa 8 uzoraka po pikselu path tracingu treba preko 30. U igrama nazivi nivoa znače različite stvari, pa „Visoko“ u jednoj igri može da uključi nešto što druga čuva za „Ultra“.

## Uticaj na performanse

Veoma veliki. Ovo je obično najskuplja opcija u meniju.

- **Samo refleksije ili samo senke:** često od 20 do 40% manje FPS-a.
- **Više efekata zajedno:** FPS može da padne na polovinu.
- **Path tracing:** često ostane samo četvrtina početnog FPS-a ili manje, pa se praktično uvek koristi uz apskejling i generisanje frejmova.

Ovo su okvirne brojke, jer su razlike među igrama i karticama ogromne. Cena raste sa brojem piksela, pa je ray tracing mnogo lakši na 1080p nego na 4K. Troši i dodatnu video memoriju za kutije oko trouglova, često oko 1 GB ili više, a više posla ima i procesor.

Demo je mala soba, pa jaka grafička kartica neće ni osetiti razliku između nivoa. Brojač zraka na panelu je tu bolja mera od FPS-a.

## Kada ga koristiti

- **Sporije i lepe igre za jednog igrača** dobijaju najviše: imaš vremena da gledaš okolo, a FPS nije presudan.
- **Takmičarske igre:** ostavi ga isključenog. Više FPS-a i manje kašnjenje komandi pomažu više od lepših refleksija.
- **Prvo uključi apskejling** (DLSS, FSR ili XeSS). Sa manje piksela za praćenje ray tracing postaje mnogo pristupačniji.
- **Ako ne možeš da priuštiš sve,** biraj prema sceni. Refleksije se ističu u mokrim gradovima i staklenim enterijerima, a odbijena svetlost u sobama i šumama. Ray tracing senke se obično najteže primete.
- **Ako ga tvoja kartica ne podržava,** nemoj da ga forsiraš. Neke igre tada isti posao rade u običnim šejderima, što je veoma sporo.
- **Uporedi pre nego što odlučiš.** U nekim igrama je razlika očigledna, a u drugima su klasični trikovi toliko dobri da izgubiš pola FPS-a zbog nečega što tokom igre nećeš primetiti.
