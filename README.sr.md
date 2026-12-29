# Settings Lab

[English](README.md) | **Srpski**

**Saznaj šta zaista radi svako podešavanje u video igrama, tako što ga sam isprobaš.**

**Sajt: [m1hailo1.github.io/Video-Game-Settings-Study](https://m1hailo1.github.io/Video-Game-Settings-Study/)**

![Glavni meni, a iza njega jezero i logorska vatra noću](docs/screenshots/sr/main-menu.webp)

Svaka igra za računar ima meni pun izraza kao što su _anti-aliasing_, _anizotropno filtriranje_, _ambijentalna okluzija_ ili _bloom_. Većina igrača ih menja nasumično, ili samo izabere „Visoko” i nada se najboljem. Settings Lab je interaktivni sajt koji ta podešavanja objašnjava jedno po jedno:

- **Vidi:** svako podešavanje ima svoju 3D scenu, napravljenu baš da pokaže taj efekat. Promeniš podešavanje i slika se odmah menja.
- **Uporedi:** prevlačenjem linije preko scene vidiš obe verzije jednu pored druge.
- **Izmeri:** brojač FPS-a pokazuje koliko podešavanje usporava crtanje.
- **Razumi:** kratak tekst objašnjava šta podešavanje radi, kako radi i kada vredi da se uključi.

Projekat je napravljen kao fakultetski zadatak. Radi u pregledaču i kao Windows aplikacija bez interneta, na šest jezika.

## Sadržaj

- [Slike](#slike)
- [Šta sajt ima](#šta-sajt-ima)
- [Obrađena podešavanja](#obrađena-podešavanja)
- [Tehnologije](#tehnologije)
- [Pokretanje](#pokretanje)
- [Struktura projekta](#struktura-projekta)
- [Kako radi](#kako-radi)
- [Objavljivanje](#objavljivanje)
- [Materijali i licenca](#materijali-i-licenca)

## Slike

### Sajt

<table>
<tr>
<td width="50%"><img src="docs/screenshots/sr/settings.webp" alt="Podešavanja"><br><b>Podešavanja</b>: sva 44 podešavanja, raspoređena kao u meniju neke igre</td>
<td width="50%"><img src="docs/screenshots/sr/playground.webp" alt="Poligon"><br><b>Poligon</b>: 21 podešavanje spojeno u jednoj sceni</td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/sr/how-a-frame-is-made.webp" alt="Kako nastaje slika"><br><b>Kako nastaje slika</b>: koraci iza jednog frejma, a svaki je izmeren</td>
<td width="50%"><img src="docs/screenshots/sr/my-pc.webp" alt="Moj računar"><br><b>Moj računar</b>: predlog na osnovu merenja grafičke kartice</td>
</tr>
</table>

### Neke od demonstracija

<table>
<tr>
<td width="50%"><img src="docs/screenshots/sr/resolution.webp" alt="Rezolucija i skala renderovanja"><br><b>Rezolucija i skala renderovanja</b>: komora za testiranje sa portalima koji rade</td>
<td width="50%"><img src="docs/screenshots/sr/shadows.webp" alt="Kvalitet senki"><br><b>Kvalitet senki</b>: levo nizak kvalitet, desno visok</td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/sr/volumetric-fog.webp" alt="Volumetrijska magla i svetlo"><br><b>Volumetrijska magla i svetlo</b>: obična magla i pravi snopovi svetlosti</td>
<td width="50%"><img src="docs/screenshots/sr/ray-tracing.webp" alt="Ray tracing"><br><b>Ray tracing</b>: levo isključen, desno na visokom nivou</td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/sr/global-illumination.webp" alt="Globalno osvetljenje"><br><b>Globalno osvetljenje</b>: sunce koje se odbija od crvenog zida</td>
<td width="50%"><img src="docs/screenshots/sr/motion-blur.webp" alt="Zamućenje pokreta"><br><b>Zamućenje pokreta</b>: dvoboj na polju pod mesečinom</td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/sr/draw-distance.webp" alt="Daljina prikaza i nivo detalja"><br><b>Daljina prikaza i nivo detalja</b>: let balonom iznad doline</td>
<td width="50%"><img src="docs/screenshots/sr/aim-assist.webp" alt="Pomoć pri nišanjenju"><br><b>Pomoć pri nišanjenju</b>: streljana na vašaru i simulirani igrač</td>
</tr>
</table>

### Teorija ispod svake demonstracije

![Teorija o anti-aliasingu i kartica „Ukratko” pored nje](docs/screenshots/sr/theory.webp)

## Šta sajt ima

- **Demonstracije:** 44 interaktivne 3D scene, sa više nivoa za svako podešavanje, brojačem FPS-a i, gde ima smisla, poređenjem dve verzije
- **Teorija:** uz svako podešavanje piše šta je, kako radi, koliko košta i kada se koristi, sa vezama ka srodnim podešavanjima
- **Poligon:** 21 podešavanje u jednoj sceni, sa gotovim i sačuvanim profilima i merenjem koliko koje troši
- **Kako nastaje slika:** 12 koraka od mape senki do gotove slike, izmerenih na tvojoj grafičkoj kartici
- **Moj računar:** meri grafičku karticu i predlaže nivo za svako podešavanje, sa razlogom
- **Vodič:** šta prvo da smanjiš kad igra seče, u zavisnosti od toga šta se tačno dešava
- **Rečnik:** 31 pojam objašnjen za ljude koji ne igraju igre, i kad pređeš mišem preko reči u teoriji
- **Pretraga** svih podešavanja, i po nazivima koje koriste igre
- **Jezici:** srpski, engleski, nemački, francuski, španski i italijanski
- **Tamna i svetla tema:** izbor teme i jezika se pamti

## Obrađena podešavanja

- **Ekran** (6): Rezolucija i skala renderovanja, Režim prikaza, V-Sync, Ograničenje FPS-a, Osvetljenost i gama, HDR
- **Grafika** (12): Anti-aliasing, Upscaling (DLSS / FSR / XeSS), Generisanje frejmova, Kvalitet tekstura, Filtriranje tekstura, Kvalitet senki, Ambijentalna okluzija, Refleksije, Globalno osvetljenje, Ray tracing, Daljina prikaza i nivo detalja, Volumetrijska magla i svetlo
- **Efekti** (8): Bloom, Zamućenje pokreta, Dubinska oštrina, Odsjaj sočiva, Hromatska aberacija, Filmsko zrno, Vinjeta, Izoštravanje
- **Zvuk** (4): Jačina zvuka, Podešavanje zvučnika, Prostorni zvuk, Dinamički opseg
- **Kontrole** (6): Osetljivost miša, Ubrzanje miša, Obrnuta Y osa, Mrtva zona palice, Pomoć pri nišanjenju, Vibracija
- **Igranje** (4): Vidno polje, Drmanje kamere i ljuljanje, HUD, Težina
- **Pristupačnost** (4): Titlovi, Režim za daltoniste, Veličina interfejsa i teksta, Drži ili pritisni

## Tehnologije

| Alat                                                                                    | Čemu služi                                               |
| --------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| [React](https://react.dev) i [React Router](https://reactrouter.com)                    | Interfejs i prelazak sa stranice na stranicu             |
| [Three.js](https://threejs.org)                                                         | 3D grafika u pregledaču (WebGL)                          |
| [React Three Fiber](https://r3f.docs.pmnd.rs) i [drei](https://drei.docs.pmnd.rs)       | Three.js scene napisane kao React komponente             |
| [three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh)                           | Brzo praćenje zraka za refleksije i globalno osvetljenje |
| [i18next](https://www.i18next.com)                                                      | Prevodi                                                  |
| [react-markdown](https://github.com/remarkjs/react-markdown)                            | Prikaz teorije napisane u Markdown-u                     |
| [Vite](https://vite.dev)                                                                | Razvojni server i pravljenje gotovog sajta               |
| [Electron](https://www.electronjs.org) i [electron-builder](https://www.electron.build) | Windows aplikacija koja radi bez interneta               |
| [oxlint](https://oxc.rs) i [Prettier](https://prettier.io)                              | Provera i formatiranje koda                              |
| [GitHub Pages](https://pages.github.com)                                                | Besplatan hosting                                        |

Sajt je potpuno statičan: nema server ni bazu podataka. Jezik, tema i sačuvani profil ostaju u pregledaču.

## Pokretanje

Potreban je [Node.js](https://nodejs.org) 20 ili noviji.

```bash
git clone https://github.com/M1hailo1/Video-Game-Settings-Study.git
cd Video-Game-Settings-Study
npm install
npm run dev
```

Zatim otvori adresu koju Vite ispiše (obično http://localhost:5173).

| Komanda                | Šta radi                                       |
| ---------------------- | ---------------------------------------------- |
| `npm run dev`          | Pokreće razvojni server                        |
| `npm run build`        | Pravi gotov sajt u folderu `dist/`             |
| `npm run preview`      | Prikazuje gotov sajt lokalno                   |
| `npm run lint`         | Traži greške u kodu                            |
| `npm run format`       | Formatira sve fajlove                          |
| `npm run format:check` | Proverava formatiranje, ali ništa ne menja     |
| `npm run desktop`      | Pravi sajt i otvara ga kao aplikaciju          |
| `npm run exe`          | Pakuje sve u jedan `.exe` u folderu `release/` |

### Windows aplikacija bez interneta

`npm run exe` pravi `release/Settings Lab.exe`, jedan fajl od oko 100 MB kome ne trebaju ni instalacija, ni internet, ni pregledač. Sadrži isti sajt kao na internetu. F11 uključuje ceo ekran.

Fajl nije digitalno potpisan, pa Windows pri prvom pokretanju može da prikaže SmartScreen upozorenje. Tada izaberi _More info_ → _Run anyway_.

## Struktura projekta

```
├── .github/workflows/       Automatsko objavljivanje na GitHub Pages
├── docs/screenshots/        Slike za README
├── electron/                Prozor i ikonica Windows aplikacije
├── public/                  Fajlovi koji se samo kopiraju (ikonica sajta)
├── src/
│   ├── settings/            Spisak svih podešavanja, od kog nastaje ceo sajt
│   ├── demos/               Po jedna interaktivna scena za svako podešavanje
│   ├── viewer/              Zajednički okvir za sve scene (kamera, FPS, poređenje)
│   ├── theory/              Teorija, po jedan fajl za svako podešavanje i jezik
│   ├── playground/          Scena Poligona i njeno crtanje korak po korak
│   ├── frame/               Stranica „Kako nastaje slika”
│   ├── my-pc/               Merenje grafičke kartice i predlog podešavanja
│   ├── glossary/            Pojmovi iz rečnika i njihovo pronalaženje u teoriji
│   ├── menu/                3D scena iza glavnog menija
│   ├── i18n/                Prevodi, po jedan fajl za svaki jezik
│   ├── pages/               Po jedna komponenta za svaku stranicu
│   ├── components/          Delovi interfejsa koji se koriste na više mesta
│   └── hooks/               Zajednička React logika
├── index.html               Početni HTML
└── vite.config.js           Podešavanja za Vite
```

## Kako radi

- **Jedan spisak za ceo sajt:** svako podešavanje je upisano jednom, u `src/settings/registry.js`. Od tog spiska nastaju meni i stranice.
- **Zajednički okvir:** `src/viewer/DemoViewer.jsx` svakoj demonstraciji daje 3D prikaz, kameru, brojač FPS-a i panel sa opcijama. Demonstracija dodaje samo svoju scenu i kontrole, pa sve stranice rade na isti način.
- **Poređenje:** scena se crta dva puta, na dva platna jedno preko drugog, a gornje je isečeno na mestu linije. Dok traje poređenje, FPS je skriven jer ne bi bio tačan.
- **Prave tehnike:** gde god je moguće, demonstracije koriste iste postupke kao igre, na primer mape senki, TAA, FSR 1, SSR ili praćenje zraka. Ono što pregledač ne može da izmeri ili uradi je simulirano, na primer HDR ekran ili grafička kartica bez dovoljno memorije.
- **Sve je napravljeno u kodu:** modeli, teksture i zvuci nastaju u programu, pa scene ne preuzimaju slike ni modele.
- **Učitavanje po potrebi:** Three.js i scene se učitavaju tek kad zatrebaju, pa se spisak podešavanja otvara brzo.
- **Kad 3D ne radi:** ako pregledač nema WebGL2 ili se scena sruši, umesto nje se prikaže objašnjenje, a teorija i ostatak stranice rade i dalje.
- **Prevodi:** komponente ne sadrže tekst, već ga uzimaju iz `src/i18n/locales/`. Srpski je podrazumevani jezik. Ono što nije prevedeno prikazuje se na engleskom.

Detaljan opis svake stranice i svih 44 demonstracija je u [engleskoj verziji](README.md#how-it-works).

## Objavljivanje

Sajt se objavljuje automatski. Posle svakog push-a na granu `master`, GitHub Actions instalira pakete, proveri kod i formatiranje, napravi sajt i objavi ga na GitHub Pages. Ako provera ne prođe, nova verzija se ne objavljuje.

## Materijali i licenca

Ne koriste se tuđe slike, modeli ni zvuci. Sve teksture, 3D modeli i zvuci su napravljeni u kodu za ovaj projekat.

Kod je objavljen pod [MIT licencom](LICENSE).
