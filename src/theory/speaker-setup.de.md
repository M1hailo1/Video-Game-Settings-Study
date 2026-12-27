## Was es ist

Ein Spiel gibt „den Ton“ nicht als ein Signal aus. Es sendet eine Reihe von **Kanälen**, einen für jeden Lautsprecher, den es bei dir erwartet. Die Einstellung **Lautsprecher-Setup** sagt dem Spiel, welche das sein sollen:

- **Kopfhörer**: zwei Kanäle, einer pro Ohr, so gefiltert, dass Geräusche von überall um dich herum zu kommen scheinen (siehe Räumlicher Klang).
- **Stereo**: zwei Kanäle, **links** und **rechts**, für zwei Lautsprecher oder einen Fernseher.
- **5.1**: fünf vollwertige Lautsprecher um dich herum (vorne links, **Center**, vorne rechts und zwei **Surrounds** etwas hinter dir) plus ein **Subwoofer** für den tiefen Bass. Die „.1“ ist der Subwoofer: Er spielt nur die tiefsten Töne, deshalb zählt er als Zehntel eines Kanals.
- **7.1**: wie 5.1, aber die Surrounds rücken an deine Seiten, und zwei weitere Lautsprecher stehen hinter dir.

Die Einstellung sollte zu dem passen, was du wirklich hast. Tut sie das nicht, sind sich Spiel und Geräte uneinig, wohin jedes Geräusch gehört, und unterwegs geht etwas verloren.

## Wie es funktioniert

**Das Spiel platziert jedes Geräusch zwischen Lautsprechern.** Für jedes Geräusch kennt es die Richtung von dir aus gesehen. Dann schickt es das Geräusch an die beiden Lautsprecher links und rechts dieser Richtung, an den näheren mehr. Ein Hubschrauber genau vor dir kommt aus dem Center. Fliegt er nach rechts, blendet er vom Center in den Lautsprecher vorne rechts über, dann in den rechten Surround und so weiter um dich herum. Das heißt **Panning**. Die Gesamtleistung bleibt gleich, also behält das Geräusch seine Lautstärke, während es wandert.

**Stereo kann nur zwischen links und rechts verteilen.** Ein Geräusch hinter dir landet an derselben Stelle wie eines vor dir, in der Mitte. Deshalb kann Stereo vorne und hinten nicht unterscheiden.

**Dialoge haben meist einen eigenen Kanal.** Bei 5.1 und 7.1 gehen die Stimmen an den **Center**, deshalb bleiben sie klar und vor dir, egal was um dich herum passiert. Bei Stereo werden sie gleichmäßig auf links und rechts verteilt und klingen dadurch, als kämen sie aus der Mitte.

**Der Subwoofer bekommt nur das tiefe Ende.** Explosionen, Motoren und das Wummern eines Hubschrauberrotors gehen durch einen Filter zu ihm, der nur den Bass übrig lässt, meist unter etwa 120 Hz. Bei so tiefen Tönen hören wir kaum, aus welcher Richtung sie kommen, deshalb kann ein einzelner Subwoofer irgendwo im Raum stehen.

**Wenn Einstellung und Geräte nicht zusammenpassen:**

- **Mehr Kanäle als Lautsprecher** (zum Beispiel 7.1 auf zwei Lautsprechern): Die zusätzlichen Kanäle haben kein Ziel. Oft mischen Windows oder ein AV-Receiver sie in die vorhandenen Lautsprecher. Das rettet das Geräusch, aber nicht seine Richtung: Alles hinter dir kommt jetzt von vorne. Mischt sie nichts herunter, sind sie einfach verloren. Ein fehlender Center-Kanal ist die klassische Ursache für „Ich höre die Dialoge nicht“. Die Demo zeigt diesen zweiten Fall, damit du siehst, was in den verlorenen Kanälen war.
- **Weniger Kanäle als Lautsprecher** (zum Beispiel Stereo auf 5.1): Die übrigen Lautsprecher bekommen nichts und bleiben stumm. Manche Receiver können mit **Upmix** erraten, was sie ihnen schicken sollen, aber die echten Richtungen aus dem Spiel sind weg.
- **Kopfhörermodus auf Lautsprechern**: Das Spiel filtert den Ton, als ginge er direkt in jedes Ohr. Bei Lautsprechern hört jedes Ohr aber auch den anderen Lautsprecher und den Raum, deshalb verfärbt die Filterung den Klang seltsam, statt ihn um dich herum zu platzieren.
- **Stereo oder Surround auf Kopfhörern**: Stereo funktioniert, aber ohne vorne und hinten. Surround-Kanäle werden auf zwei heruntergemischt, und dabei gehen dieselben Richtungen wieder verloren. Der Kopfhörermodus des Spiels macht das viel besser.

In der Demo listet das Feld jeden Kanal auf und zeigt, ob er spielt, verloren geht oder stumm bleibt. Verlorene Kanäle erscheinen im Raum als rote Umrisse dort, wo das Spiel einen Lautsprecher erwartet hat. Die Demo bildet jeden Lautsprecher deiner Anlage mit denselben Ohrfiltern wie Räumlicher Klang um dich herum nach, auf Kopfhörern hörst du also, wo jeder steht.

## Leistungskosten

Keine nennenswerten. Das Spiel berechnet die Richtung jedes Geräuschs ohnehin, und es auf zwei, sechs oder acht Kanäle zu verteilen sind ein paar Multiplikationen pro Geräusch. Der Kopfhörermodus kostet etwas mehr, weil er jedes Geräusch für jedes Ohr filtert, aber selbst das ist winzig neben der Grafik.

## Wann du es nutzt

- **Stell genau das ein, was du hast.** Kopfhörer für alle Kopfhörer, Stereo für zwei Lautsprecher, Fernseher oder Laptop, 5.1 oder 7.1 nur, wenn wirklich so viele Lautsprecher angeschlossen sind.
- **Prüfe auch Windows.** In den Soundeinstellungen sollte die Lautsprecherkonfiguration deines Ausgabegeräts (Stereo, 5.1 oder 7.1) zum Spiel passen. Viele Spiele lesen sie von dort, und eine falsche kann Kanäle abschneiden, bevor das Spiel überhaupt mitreden darf.
- **An einem Fernseher oder einer Soundbar** nimm Stereo, außer sie hat wirklich Surround-Lautsprecher. Die meisten Fernseher mischen Surround ohnehin herunter.
- **Auf Kopfhörern nutze den Kopfhörermodus des Spiels** oder Stereo mit eingeschaltetem räumlichem Klang. Wähle nicht 7.1 für „besseren“ Ton: Zwei Ohren hören keine acht Kanäle ohne die Filterung, die der Kopfhörermodus schon erledigt.
- **Fehlen Dialoge oder sind sie sehr leise**, geht wahrscheinlich der Center-Kanal verloren. Stell Spiel und Windows auf dieselbe Anordnung oder beide auf Stereo.
