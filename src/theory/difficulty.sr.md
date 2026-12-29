## Šta je to

Težina određuje koliko ti igra prašta greške. Iza jedne reči kao što je _Normalno_ ili _Teško_ obično stoje desetine brojeva i pravila koji se menjaju zajedno, a igre retko kažu koji.

Demo je borba noževima u pustinji, jedan protiv četvorice, u kojoj je pet takvih pravila otkriveno.

## Kako radi

### Brojevi

Najjednostavniji način da igra bude teža je da protivnici dobiju više **zdravlja**, a njihovi udarci nanose više **štete**. To je lako napraviti: protivnici su isti, samo su brojevi drugačiji.

Na to se igrači i najviše žale. Kada protivnik samo ima više zdravlja, radiš isto to, samo duže. Takve protivnike igrači zovu **bullet sponge** (sunđer za metke).

### Ponašanje

Drugi način je da se promeni ono što protivnici rade:

- **Koliko njih napada odjednom.** U mnogim akcionim igrama protivnici ne jurišaju svi zajedno, nego čekaju red. Igra deli ograničen broj dozvola za napad, koje se često zovu **tokeni**. U demou dozvolu ima protivnik sa crvenim krugom, a onaj sa žutim čeka na nju.
- **Koliko traje najava.** Pre udarca protivnik podigne nož. To se zove **telegraphing** i daje ti vreme da reaguješ. Čoveku treba oko četvrt sekunde samo da reaguje na ono što vidi, a onda još mora da odluči šta će.
- **Koliko se odmaraju.** Pauza između napada je tvoja prilika za udarac.

Sakrij skrivena pravila u demou i videćeš borbu onako kako je igra obično prikazuje.

### Šta najviše utiče

Zavisi od toga ko igra. Ovo je procenat dobijenih borbi u našoj simulaciji, sa po 1000 borbi za svaki broj (demo ih odigra 200, pa se njegovi brojevi malo razlikuju):

| Igrač    | Lako | Normalno | Teško |
| -------- | ---- | -------- | ----- |
| Početnik | 100% | 26%      | 0%    |
| Prosečan | 100% | 92%      | 7%    |
| Iskusan  | 100% | 100%     | 54%   |

Isto _Normalno_ je za jednog igrača skoro sigurna pobeda, a za drugog uglavnom poraz. Zato nijedan nivo ne može da odgovara svima.

Menjali smo i samo po jedno pravilo, sa vrednosti za Normalno na vrednost za Teško. Kod prosečnog igrača najviše su uticali **kraća najava** i **više zdravlja**: umesto oko 95% dobijao je oko 70% borbi. Treći napadač sam po sebi nije promenio skoro ništa, jer svaki blokiran nož ujedno otvori jednog protivnika.

Ovi igrači su simulirani i pojednostavljeni, pa brojevi važe samo za ovaj demo. Pravi studiji rade nešto slično, ali igru testiraju i sa pravim ljudima.

### Prilagodljiva težina

Neke igre menjaju težinu dok igraš. _Resident Evil 4_ neprimetno oslabi protivnike kada ti ne ide, a ojača ih kada ti ide dobro. _Left 4 Dead_ ima „Direktora“ koji odlučuje kada će poslati još zombija, a kada će te pustiti da odmoriš.

U demou svaki primljen udarac spušta nivo, a svaki pobeđen protivnik ga podiže. Početnik tada dobija oko 90% borbi, a iskusan igrač, koji na Normalno nikad ne gubi, ponekad i izgubi.

Ima i manu. Kada igrači to primete, mogu namerno da igraju loše da bi im bilo lakše, ili da osete da pobeda nije stvarno njihova. Zato neke igre dozvoljavaju da se to isključi, a neke ga uopšte ne pominju.

## Cena performansi

Praktično nikakva. Pravila su samo nekoliko brojeva. U nekim igrama viši nivo donosi i više protivnika, pa tada procesor i grafička kartica imaju malo više posla.

## Kada ga koristiti

- **Kreni od Normalno** ako nisi siguran. To je obično nivo po kome je igra pravljena.
- **Izaberi Lako ili Story** ako te najviše zanima priča, ako ti je ovakva igra nova ili ako nemaš mnogo vremena.
- **Izaberi Teško** ako već poznaješ žanr i želiš da moraš da koristiš sve što igra nudi.
- **Menjaj ga usput** ako igra to dozvoljava. Ako deseti put izgubiš istu borbu i više ti nije zabavno, spusti ga.
- **Proveri na šta utiče.** Neke igre vezuju dostignuća ili krajeve za nivo, ili ne dozvoljavaju da ga kasnije ponovo podigneš.
- **Potraži odvojene opcije.** Sve više igara dozvoljava da posebno menjaš štetu, vreme za blok ili zdravlje protivnika. To najviše znači igračima sa invaliditetom, jer mogu da olakšaju samo ono što ih zaustavlja.
