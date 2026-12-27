## Was es ist

Ein Spiel kann nicht seine ganze Welt auf einmal in voller Qualität zeichnen. Deshalb geht es zwei Kompromisse ein:

- **Sichtweite** (Draw Distance): bis wohin Objekte überhaupt gezeichnet werden.
- **Detailgrad** (Level of Detail, LOD): bis wohin die feineren Modelle benutzt werden, bevor einfachere sie ersetzen.

Viele Spiele verstecken beides hinter einer einzigen Einstellung. In der Demo sind sie getrennt, damit du siehst, was jede bewirkt.

## Wie es funktioniert

### Dasselbe Objekt in mehreren Versionen

Jedes Modell gibt es in ein paar Versionen. Die feinste heißt **LOD 0**, und jede weitere hat weniger Dreiecke. Die Eiche in der Demo beginnt mit fast 1500 Dreiecken und endet mit gerade einmal zwei.

Der Grund ist einfach: Ein Baum in einem halben Kilometer Entfernung bedeckt ein paar Pixel. Tausend Dreiecke würde dort niemand sehen, aber die Grafikkarte müsste sie trotzdem verarbeiten.

Wähle die Ansicht „Stufen“ und beweg den Regler für den Detailgrad. Schalte dann „Drahtgitter“ ein und sieh dir den fernen Wald durch das Fernglas an.

### Ein Baum, der nur ein Bild ist

Die einfachste Version eines Baums ist ein flaches Bild, das sich dir immer zudreht (ein **Billboard** oder **Impostor**). Die Demo macht es, indem sie ihr eigenes feinstes Modell von der Seite fotografiert. Aus der Ferne fällt der Trick kaum auf. Von oben schon eher, weil das Bild nur von der Seite aufgenommen wurde.

### Was gar nicht gezeichnet wird

Vor dem Zeichnen sortiert das Spiel alles aus, was nicht zu sehen ist:

- **Außerhalb des Blicks:** was hinter dir oder seitlich liegt (Frustum Culling). Auf der kleinen Karte sind nur die Punkte im weißen Keil farbig.
- **Zu weit weg:** was jenseits der Sichtweite liegt. Kleine Dinge verschwinden früher: Heuballen sind in der Demo schon bei weniger als der halben Entfernung der Bäume weg.
- **Verdeckt:** was hinter einem Gebäude oder Hügel liegt (Occlusion Culling). Die Demo macht das nicht, viele Spiele schon.

Die Burg wird immer gezeichnet. Auch Spiele machen oft eine Ausnahme für **Wahrzeichen**, damit der Spieler weiß, wohin er muss.

### Aufploppen und wie man es versteckt

Überschreitet ein Objekt eine Grenze, erscheint es plötzlich oder ändert seine Form. Das nennt man **Pop-in**. Zwei verbreitete Tricks mildern es:

- **Überblenden:** Beide Versionen werden kurz gleichzeitig gezeichnet und teilen sich die Pixel. Aus der Nähe siehst du ein feines Punktmuster.
- **Nebel:** Die Farbe der Ferne verbirgt die Grenze. Ältere Spiele waren deshalb oft seltsam neblig.

## Wie Spiele es nennen

- **Sichtweite**, **Zeichendistanz** oder **Renderdistanz** ist, wie weit Dinge gezeichnet werden.
- **Detailgrad**, **LOD-Qualität**, **Objektdetails** oder **Weltdetails** ist, wie fein sie sind.
- **Vegetationsdistanz** und **Grasdistanz** sind dasselbe, nur für Pflanzen und Gras.
- **Nanite** in der Unreal Engine 5 zerlegt Modelle in kleine Gruppen von Dreiecken und wählt den Detailgrad für jede Gruppe selbst. Deshalb werden dort nie ganze Modelle plötzlich ausgetauscht.

## Leistungskosten

- **Prozessor:** mittel bis hoch. Jedes Objekt muss geprüft und zum Zeichnen vorbereitet werden. Deshalb belastet diese Einstellung den Prozessor oft stärker als die meisten Grafikoptionen.
- **Grafikkarte:** mittel. Mehr Dreiecke und mehr Objekte, und vor allem mehr Schatten.
- **Speicher:** Feinere Modelle und ihre Texturen müssen früher geladen werden.

Die Zahl der Dreiecke in den Optionen zeigt, wie viel gespart wird. „Ohne Vereinfachung“ zählt dieselben Objekte, als wären alle auf LOD 0.

## Wann du es nutzt

- **In Spielen mit offener Welt** verändert die Sichtweite den Eindruck mehr als viele andere Einstellungen. Stell sie so hoch, wie es geht.
- **Fallen die FPS, wenn du zu einer Stadt schaust**, und eine niedrigere Auflösung ändert nichts, ist wahrscheinlich der Prozessor schuld. Dann ist das die Einstellung zum Senken.
- **In kompetitiven Spielen** prüfe, was genau sie ändert. Spieler werden meist für alle in derselben Entfernung gezeichnet, aber Gras und kleine Objekte können verschwinden, sodass Gegner leichter zu sehen sind.
- **Auf einem kleinen Bildschirm oder bei niedriger Auflösung** reicht oft die mittlere Stufe, weil man kleine Details in der Ferne ohnehin nicht sieht.
