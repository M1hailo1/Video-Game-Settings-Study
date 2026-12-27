## Was es ist

Richte eine Kamera auf die Sonne, und auf dem Foto erscheinen Dinge, die gar nicht da sind: Strahlen um die Sonne, ein blasser Ring und eine Reihe farbiger Kreise quer über das Bild. Das sind **Blendenflecke** (Lens Flare). Ein Kameraobjektiv besteht aus mehreren Glasstücken, und an jeder Oberfläche prallt ein wenig Licht ab. Bei gewöhnlichen Szenen merkst du das nicht, bei einem sehr hellen Licht wird der abgeprallte Teil sichtbar.

Deine Augen sehen diese Kreise nicht, wenn du in die Sonne schaust. Trotzdem haben wir sie in so vielen Filmen und Fotos gesehen, dass sie uns sagen: „Dieses Licht ist wirklich stark.“ Spiele zeichnen sie aus demselben Grund wie Bloom: Ein Bildschirm kann dich nicht blenden, also ahmt er nach, was eine geblendete Kamera tut.

Im Menü heißt die Einstellung **Lens Flare** oder **Blendenflecke**, meist nur An und Aus. Manchmal gehört sie zu den **Linseneffekten** oder zur **Nachbearbeitung**.

## Wie es funktioniert

Die Kreise, **Ghosts** genannt, liegen immer auf einer geraden Linie, die vom Licht durch die Bildschirmmitte auf die andere Seite führt. Deshalb gleiten sie in die Gegenrichtung, wenn du die Kamera drehst. Spiele haben zwei Wege, sie zu zeichnen, und die Demo hat beide.

### Sprites

Das ist der ältere und immer noch häufigste Weg:

1. Ein Künstler markiert die Lichter, die Blendenflecke haben sollen, etwa die Sonne oder Scheinwerfer, und bereitet kleine Bilder vor: ein Leuchten, Strahlen, einen Ring, Kreise.
2. In jedem Bild berechnet das Spiel, wo das Licht auf dem Bildschirm ist, und reiht die Bilder auf der Linie durch die Mitte auf.
3. Die Bilder werden zum Bild **addiert**, sie hellen also nur auf und verdecken nie etwas.
4. Das Spiel muss prüfen, ob das Licht überhaupt zu sehen ist. Die Demo testet 24 Punkte auf der Fläche des Lichts gegen die **Tiefe** der Szene. Verdeckt ein Baum die Hälfte davon, sind die Blendenflecke halb so stark. Ohne diese Prüfung würden sie durch Wände leuchten, was in manchen älteren Spielen wirklich vorkam.

Der Künstler hat volle Kontrolle über das Aussehen, aber ein Licht, das niemand markiert hat, bekommt keine Blendenflecke.

### Aus dem Bild

Der neuere Weg weiß nichts von Lichtern, er kennt nur das fertige Bild:

1. Er behält nur die Pixel, die heller als Weiß sind (wie Bloom), in einer kleineren Kopie des Bildes.
2. Er zeichnet diese Kopie mehrmals, um die Bildschirmmitte gespiegelt und skaliert, jedes Mal in einer anderen Farbe. Jeder helle Punkt landet so von selbst auf der richtigen Linie.
3. Er zeichnet das Ergebnis weich und addiert es zum Bild.

Es gibt nichts zu markieren, und was verdeckt ist, erzeugt keine Blendenflecke, weil es nicht im Bild ist. Dafür bekommt alles Helle welche, auch wenn du es nicht willst, und ein Licht knapp außerhalb des Bildschirms gar keine.

### Klassisch und filmisch

Der **klassische** Stil ahmt ein gewöhnliches Fotoobjektiv nach. **Filmisch** ahmt **anamorphe** Objektive nach, die ein breites Bild auf schmaleren Film stauchen. Ihre Blendenflecke sind ein langer waagerechter Streifen, meist blau. Aus dem Bild entsteht er, indem die hellen Teile nur nach links und rechts verwischt werden, in mehreren Schritten, die immer weiter reichen.

## Leistungskosten

Sehr gering. Die Demo zeichnet höchstens 33 kleine Bilder für drei Lichter oder macht 5 bis 6 zusätzliche Durchgänge, vier oder fünf davon mit einem Viertel der Breite und Höhe des Bildschirms. Auf einer normalen Grafikkarte ist der Unterschied schwer zu messen.

Spürbar werden kann es nur in Szenen mit Dutzenden markierter Lichter, wenn viele große durchsichtige Bilder übereinanderliegen, oder in seltenen Spielen, die den Weg des Lichts durch ein echtes Objektiv simulieren.

## Wann du es nutzt

- **In langsamen, schönen Spielen** lass sie an, wenn du den Filmlook magst. Die Fahrt in den Sonnenuntergang wirkt damit wärmer und kräftiger.
- **In kompetitiven Spielen** schalte sie aus. Sie verdecken einen Teil des Bildes genau dann, wenn du zum Licht schaust, und von dort greifen Gegner besonders gern an.
- **Schalte sie aus, wenn es dich stört**, dass du durch die Augen einer Figur schaust und trotzdem Kameraeffekte siehst. Viele Spieler finden das seltsam, denn Augen haben kein solches Objektiv.
- **Schalte sie nicht wegen der Leistung aus**, du gewinnst praktisch nichts.
- **Sind helle Lichter ohne sie immer noch zu stark**, sieh auch bei Bloom nach, das oft eine eigene Einstellung ist.
