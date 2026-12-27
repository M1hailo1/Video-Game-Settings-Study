## Was es ist

**Frame-Generierung** fügt erfundene Bilder zwischen die ein, die das Spiel wirklich gezeichnet hat. Das Spiel zeichnet 60 Bilder pro Sekunde, die Grafikkarte ergänzt zwischen je zweien eines, und der Bildschirm zeigt 120. Die Bewegung wirkt flüssiger, aber das Spiel selbst läuft kein bisschen schneller.

Im Menü heißt sie **DLSS Frame Generation** (NVIDIA), **FSR Frame Generation** (AMD) oder **XeSS Frame Generation** (Intel). Daneben steht manchmal ein Faktor:

| Faktor | Generierte Bilder zwischen zwei echten | Aus 60 echten FPS | Anteil erfundener Bilder |
| ------ | -------------------------------------- | ----------------- | ------------------------ |
| 2x     | 1                                      | 120               | 50 %                     |
| 3x     | 2                                      | 180               | 67 %                     |
| 4x     | 3                                      | 240               | 75 %                     |

## Wie es funktioniert

### Zwei Bilder und der Weg dazwischen

Würde die Karte die zwei Bilder nur mischen, sähest du alles doppelt und halb durchsichtig. Sie muss also wissen, **wohin sich jedes Ding bewegt hat**:

1. **Das Spiel zeichnet zwei echte Bilder.** Zu jedem liefert es auch **Bewegungsvektoren**: wie weit sich jeder Pixel seit dem vorigen Bild bewegt hat. Dieselben Daten nutzt das Upscaling.
2. **Die Vektoren werden zur Mitte verschoben.** Hat sich ein Pfosten um 20 Pixel bewegt, sollte er im Bild auf halbem Weg beim zehnten Pixel stehen.
3. **Die Farben kommen aus beiden Bildern.** Jeder Pixel folgt seinem Vektor rückwärts ins ältere und vorwärts ins neuere Bild, und die beiden Farben werden gemischt.
4. **Lücken werden gefüllt.** Fährt das Auto weiter, gibt es ein Stück Straße frei, das nur in einem der beiden Bilder zu sehen ist. Auch am Bildschirmrand fehlen manche Dinge in einem Bild. Dort muss die Karte raten.

### Wo es schiefgeht

Halte die Demo an und geh die Bilder einzeln durch. Die Fehler sitzen immer an denselben Stellen:

- **Räder.** Ein Vektor ist eine gerade Linie, ein Rad dreht sich im Kreis. Macht es zwischen zwei Bildern eine halbe Umdrehung, führt der gerade Weg mitten durch das Rad, und es zerfällt.
- **Schatten.** Der Vektor sagt, wie sich die **Straße** bewegt, nicht der Schatten darauf. Deshalb wird der Schatten des Autos mit dem Asphalt nach hinten gezogen und erscheint doppelt.
- **Kanten bewegter Dinge**, wo der Hintergrund frei wird.
- **Die Spieloberfläche.** Ist der Tacho schon im Bild, glaubt die Karte, er sei auf das Gras dahinter gemalt, und zieht ihn mit. Deshalb fügen gute Spiele die Oberfläche **nach** der Generierung ein.

Je mehr echte Bilder es gibt, desto weniger bewegt sich alles dazwischen und desto kleiner sind die Fehler. Vergleiche in der Demo 15 und 60 FPS.

### Wo die KI ins Spiel kommt

DLSS verlässt sich nicht nur auf die Vektoren des Spiels. Es vergleicht auch die beiden Bilder und sucht darin nach Bewegung (_Optical Flow_), sodass es auch Schatten und Spiegelungen folgen kann. Ein **neuronales Netz** entscheidet dann, welchen Daten es traut. FSR 3 nutzt ebenfalls Optical Flow, aber mit handgeschriebenen Regeln, während neuere Versionen von FSR und XeSS auch ein Netz verwenden.

### Warum die Reaktion nicht schneller ist

Ein Zwischenbild kann erst entstehen, wenn **beide** echten existieren. Die Karte stellt also ein neues Bild fertig, zeigt es aber nicht sofort: Erst kommen die generierten, dann das neue. Sieh dir die schrägen Linien in der Demo an: Mit Generierung sind sie länger.

| 30 echte FPS | Angezeigt | Verzögerung in der Demo |
| ------------ | --------- | ----------------------- |
| Aus          | 30 FPS    | 33 ms                   |
| 2x           | 60 FPS    | 50 ms                   |
| 4x           | 120 FPS   | 58 ms                   |
| Echte 60 FPS | 60 FPS    | 17 ms                   |

Die generierten Bilder wissen auch nichts von deiner letzten Bewegung. Trittst du auf die Bremse, zeigen sie noch den alten Weg. Deshalb sehen 60 generierte FPS aus wie 60, fühlen sich aber an wie 30 oder etwas schlechter.

Um einen Teil der Verzögerung auszugleichen, schalten Spiele mit der Frame-Generierung auch **NVIDIA Reflex**, **AMD Anti-Lag 2** oder **Intel XeLL** ein. Sie verhindern, dass Bilder in einer Schlange warten, und funktionieren auch ohne Frame-Generierung.

### Im Spiel oder im Treiber

Es gibt auch eine Version, die in jedem Spiel funktioniert, aus dem Treiber oder einem eigenen Programm: **AFMF** (AMD), **Smooth Motion** (NVIDIA) und **Lossless Scaling**. Sie bekommen vom Spiel weder Bewegungsvektoren noch eine getrennte Oberfläche. Sie haben nur das fertige Bild und machen deshalb mehr Fehler. Hat das Spiel eine eigene Option, nimm die.

### Über diese Demo

Die Bilder der Demo entstehen wirklich auf deiner Grafikkarte, aus zwei gezeichneten Bildern und ihren Bewegungsvektoren. Es ist **unsere vereinfachte Version**, ohne Optical Flow und ohne KI, deshalb sehen Schatten und Räder schlechter aus als bei DLSS oder FSR. Die Ansicht _Fehler_ zeichnet zusätzlich das echte Bild für diesen Moment und vergleicht beide, was ein Spiel nicht kann.

Die Verzögerung ist berechnet, nicht gemessen. Die Demo lässt außerdem die Zeit weg, die die Generierung selbst braucht.

## Leistungskosten

Ein generiertes Bild ist viel billiger als ein echtes, aber nicht umsonst. Die Karte braucht für jedes ein paar Millisekunden oder weniger, und die fehlen dem Spiel. Aus 60 FPS werden deshalb oft etwa 100 bis 110 statt 120, weil die Zahl der **echten** Bilder etwas sinkt, auf 50 oder 55. Auch deshalb wächst die Verzögerung.

- **Ist der Prozessor der Engpass**, hilft Frame-Generierung am meisten: Die Karte hat Zeit übrig, und der Prozessor ist an den generierten Bildern nicht beteiligt.
- **Ist die Grafikkarte schon zu 100 % ausgelastet**, ist der Gewinn kleiner. Schalte zuerst Upscaling ein.
- Sie braucht ein paar hundert Megabyte **Grafikspeicher**. Ist er schon voll, kann das Spiel anfangen zu ruckeln.

## Wann du es nutzt

- **Sorg zuerst für mindestens 60 echte FPS**, mit Upscaling oder niedrigeren Einstellungen. Darunter sind die Fehler größer und die Verzögerung unangenehm. Frame-Generierung macht ein gutes Spiel flüssiger, rettet aber kein langsames.
- **Du brauchst einen schnellen Bildschirm.** Auf einem mit 60 Hz ist kein Platz für die zusätzlichen Bilder. 2x lohnt sich ab 120 Hz, 4x ab 240 Hz.
- **In langsameren Einzelspielerspielen** ist sie hervorragend, besonders mit Raytracing.
- **In kompetitiven Spielen** lass sie aus. Dort zählt die Reaktion mehr als die Flüssigkeit.
- **Mit einem Controller** fällt die Verzögerung weniger auf als mit der Maus.
- **Schalte Reflex oder Anti-Lag ein**, wenn das Spiel es nicht selbst tut.
- **Vergleichst du FPS-Zahlen**, prüfe, ob generierte Bilder mitgezählt sind. 120 FPS mit Generierung sind nicht dasselbe wie 120 echte FPS.
