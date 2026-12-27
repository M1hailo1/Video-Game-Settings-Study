## Was es ist

In der echten Welt hört Licht nicht auf, wenn es eine Wand trifft. Die Wand schluckt einen Teil, der Rest prallt ab und beleuchtet Boden, Decke und alles in der Nähe. Deshalb kannst du ein ganzes Zimmer sehen, auch wenn die Sonne nur in eine Ecke scheint.

Zurückgeworfenes Licht trägt auch die **Farbe** der Fläche, von der es kommt. Halte weißes Papier neben eine rote Wand, und das Papier wird rötlich. In der Demo passiert das mit der Büste an der Wand.

**Globale Beleuchtung** (Global Illumination, GI) ist der gemeinsame Name für die Techniken, die dieses zurückgeworfene Licht berechnen.

## Wie es funktioniert

**Direktes Licht** kann ein Spiel leicht berechnen: Es prüft, ob zwischen einem Punkt und der Sonne etwas steht. **Zurückgeworfenes Licht** ist viel schwerer, weil es jeden Punkt aus allen Richtungen erreicht und jede Fläche, von der es kommt, selbst von etwas anderem beleuchtet wird.

### Ohne globale Beleuchtung

Ältere Spiele gaben allen Schatten dasselbe graue Licht, das **Umgebungslicht**. Ohne es wäre alles außerhalb der Sonne völlig schwarz. Das Bild wirkt dann flach: Unter einem Tisch ist es so hell wie in der Zimmermitte. Wähle „Aus“ und schließ das Loch in der Decke. Die Sonne ist weg, aber die Schatten sind so hell wie vorher.

### Gebackenes Licht

Bewegen sich Gebäude und Sonne nicht, kann das zurückgeworfene Licht einmal berechnet werden, während das Spiel entsteht. Das Ergebnis landet in einer **Lightmap**, einem Bild, das wie eine Textur über die Flächen gelegt wird. Das Backen eines großen Levels kann Stunden dauern, aber danach liest das Spiel nur noch das fertige Bild.

Die Schwäche ist klar: Das Bild ändert sich nicht. Wähle „Gebacken“ und ändere dann die Farbe der Wand oder schließ das Loch. Das früher zurückgeworfene Licht bleibt in der Szene, obwohl seine Quelle weg ist.

### Sonden

**Lichtsonden** (Light Probes) sind im Raum verteilte Punkte. Jede merkt sich, wie viel Licht sie erreicht und von welcher Seite. Eine Fläche dazwischen nimmt den Durchschnitt der nächsten paar.

In der Demo schickt jede Sonde in jedem Bild 32 Strahlen aus und folgt so jeder Änderung. Die Sonden stehen fast zwei Meter auseinander, deshalb entgehen ihnen kleine Dinge: Der weiche Schatten unter Steinen und Sandsäcken verschwindet. Manchmal „sickert“ Licht auch durch eine dünne Wand, weil die nächste Sonde auf der anderen Seite steht.

Spiele nutzen Sonden oft auch in Levels mit gebackenem Licht, um Figuren zu beleuchten, denn für etwas, das sich bewegt, lässt sich keine Lightmap im Voraus berechnen.

### Raytracing

Hier wird das Licht für **jeden Pixel** gesucht. Ein Strahl verlässt den Punkt, den du siehst, in zufälliger Richtung, und wo er auftrifft, liest er ab, wie hell diese Stelle beleuchtet ist. Ein einzelner Strahl ergibt ein sehr körniges Bild, deshalb wird das Ergebnis mit früheren Bildern und Nachbarpixeln gemittelt.

Darum braucht das Licht nach einer Änderung einen Moment, bis es sich beruhigt. Dieselbe kleine Verzögerung gibt es in echten Spielen.

### Zahl der Abpraller

Licht kann mehr als einmal abprallen. Der erste Abpraller ändert das Bild am meisten. Jeder weitere bringt weniger, weil Flächen jedes Mal einen Teil des Lichts schlucken. Wechsle von 1 auf 4 und achte auf die Decke und die hinteren Ecken.

Wie viele Spiele spart die Demo Arbeit, indem sie die Helligkeit der Flächen von Bild zu Bild behält. Ein Strahl, der eine Wand trifft, liest den gespeicherten Wert, statt weiterzuspringen.

## Wie Spiele es nennen

- **Lumen** ist das System der Unreal Engine 5. Es verbindet Strahlen mit gespeichertem Oberflächenlicht und kann auch Raytracing-Hardware nutzen.
- **RTXGI** ist das System von NVIDIA, dessen ursprüngliches Verfahren ein Gitter aus Sonden ist, die mit Strahlen aktualisiert werden.
- **SSGI** nutzt nur, was auf dem Bildschirm ist. Es ist schnell, aber das Licht verschwindet, wenn seine Quelle das Bild verlässt, ähnlich wie bei SSR-Spiegelungen.
- **Globale Beleuchtung mit Raytracing** ist der häufigste Name in Menüs. _Metro Exodus_ hatte sie schon 2019, und die _Enhanced Edition_ von 2021 läuft nur auf Karten mit Raytracing. Deshalb spielt unsere Demo in einer Metro.

Viele Spiele haben keine eigene Einstellung dafür. GI steckt dann in der Qualität von Beleuchtung, Schatten oder Raytracing.

## Leistungskosten

- **Gebackenes Licht:** für die Grafikkarte fast umsonst. Die Lightmaps belegen Speicher und Platz auf der Festplatte.
- **Sonden:** mittel. Es hängt von der Zahl der Sonden und Strahlen ab, nicht von der Bildschirmauflösung.
- **Raytracing:** hoch, und es wächst mit der Auflösung. Oft gehört es zu den teuersten Einstellungen eines Spiels.

Unsere Station ist klein, deshalb merkst du hier vielleicht keinen Unterschied im Tempo. In einem Spiel mit offener Welt ist er groß.

## Wann du es nutzt

- **In Einzelspielerspielen** ist GI mehr wert als die meisten anderen Einstellungen, weil sie das ganze Bild verändert und nicht nur kleine Details.
- **Fehlen dir FPS**, senke GI zuerst um eine Stufe. Der Unterschied zwischen der höchsten und der mittleren ist oft klein, der Gewinn groß.
- **Mit Raytracing** schalte auch Upscaling ein, denn eine niedrigere Auflösung bedeutet auch weniger Strahlen.
- **In kompetitiven Spielen** nimm die niedrigste Stufe. Prüfe nur, ob sie Schatten heller oder dunkler macht, denn das kann beeinflussen, wie gut du Gegner siehst.
- **Hinkt oder flackert das Licht** nach plötzlichen Änderungen, liegt das am Mitteln und ist kein Fehler. Eine höhere Stufe verringert es meist.
