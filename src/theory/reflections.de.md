## Was es ist

Glänzende Oberflächen zeigen die Welt um sich herum: Pfützen, Glas, polierte Böden, Autos. In einem Spiel passiert das nicht von selbst. Die Grafikkarte zeichnet jedes Objekt einzeln, und während sie eine Pfütze zeichnet, weiß sie nicht, was darüber ist. Jede Spiegelung, die du siehst, ist eine eigene Berechnung oder ein Trick.

Die Einstellung **Spiegelungen** (auch _Reflexionen_) wählt, welcher Trick benutzt wird und wie viel Arbeit hineinfließt.

## Wie es funktioniert

Licht prallt von einem Spiegel im selben Winkel ab, in dem es ankam. Das Spiel weiß, wo Kamera und Pfütze sind, und kann deshalb leicht ausrechnen, aus welcher Richtung die Spiegelung kommt. Schwer ist erst die nächste Frage: **Was liegt in dieser Richtung?** Die Verfahren unterscheiden sich darin, wo sie die Antwort suchen.

### Cubemap

Eine **Cubemap** ist ein Bild der Umgebung in alle sechs Richtungen, meist aufgenommen, während das Spiel entstand. Die Pfütze liest einfach die Farbe aus der richtigen Richtung. Das kostet fast nichts.

Sie hat zwei Schwächen. Was sich bewegt, ist nicht auf dem Bild, deshalb fehlt in der Demo der Held. Und das Bild wurde von einem einzigen Punkt aufgenommen, von überall sonst sitzt die Spiegelung also etwas daneben. Sieh dir die Ampel in der Pfütze an und wechsle dann zu Raytracing.

### SSR

**SSR** (Screen Space Reflections) nutzt das Bild, das gerade gezeichnet wurde. Von der Pfütze aus geht es den gespiegelten Strahl in kleinen **Schritten** entlang und vergleicht seine Position mit der Tiefe des Bildes. Landet der Strahl hinter etwas, hat er es wahrscheinlich getroffen, und SSR kopiert von dort die Farbe.

Alles, was sich bewegt, ist dabei, und es passt perfekt zusammen. Aber SSR kennt nur, was **auf dem Bildschirm** ist:

- **Außerhalb des Bildes.** Schau in die Pfütze hinunter, und der Held rutscht oben aus dem Bild. Er hängt noch da, aber SSR hat nichts mehr, wovon es ihn kopieren könnte.
- **Verborgen.** Die Kamera sieht die Rückseite des Taxis nicht und auch nicht, was dahinter ist, also sieht SSR es auch nicht.

Schalte „Zeigen, was SSR nicht sieht“ ein, und die fehlenden Teile werden farbig. Spiele füllen sie mit einer Cubemap und machen den Übergang weich. Deshalb verblassen Spiegelungen in vielen Spielen nahe am Bildschirmrand, wenn du die Kamera bewegst.

### Raytracing

Hier läuft der Strahl nicht durch das Bild, sondern durch **die Szene selbst**. Das Programm sucht das erste Dreieck, das er trifft, und berechnet dort das Licht samt Schatten. Ob diese Stelle auf dem Bildschirm ist, spielt keine Rolle.

Damit nicht jedes Dreieck geprüft werden muss, ist die Szene in Kästen in Kästen sortiert (eine **BVH**). Verfehlt der Strahl einen großen Kasten, überspringt er alles darin. RTX-Karten und Radeon-Karten ab der RX-6000-Serie haben dafür eigene Hardware. Die Demo erledigt dieselbe Arbeit in einem gewöhnlichen Shader, deshalb läuft sie auch auf anderen Karten.

### Planare Spiegelungen

Ältere Spiele zeichneten oft die ganze Szene noch einmal, kopfüber unter dem Boden. Das Ergebnis ist perfekt, klappt aber nur für eine einzige ebene Fläche und verdoppelt fast die Arbeit. Für Badezimmerspiegel wird das immer noch benutzt.

### Rauheit

Stilles Wasser ist glatt, deshalb prallt jeder Strahl gleich ab, und das Bild ist scharf. Auf rauem Asphalt streuen die Strahlen, also ist die Spiegelung unscharf. Je weiter ein Objekt von der Fläche entfernt ist, desto unschärfer wird es. Erhöhe die Rauheit und vergleiche den Kopf des Helden mit dem Faden über ihm.

## Puddlegate

2018, kurz bevor _Marvel's Spider-Man_ erschien, fiel Spielern auf, dass eine Szene kleinere Pfützen hatte als im Trailer vom Vorjahr. Sie warfen dem Studio vor, die Grafik verschlechtert zu haben, und der Streit bekam den Namen „Puddlegate“. Insomniac antwortete, nur die Größe der Pfützen habe sich geändert, nicht die Qualität. Einen Monat nach dem Erscheinen kamen Pfützen-**Sticker** in den Fotomodus, sodass jeder so viele einfügen konnte, wie er wollte.

## Leistungskosten

- **Cubemap:** fast umsonst.
- **SSR:** mittel. Es hängt von der Auflösung ab, von der Zahl der Schritte und davon, wie viel des Bildschirms glänzt. Viele Spiele berechnen es in halber Auflösung.
- **Raytracing:** hoch. Es braucht auch mehr Grafikspeicher, weil die Kästen gespeichert und für alles Bewegte aktualisiert werden müssen.

Unsere Straße ist klein, deshalb können alle Verfahren schnell laufen. In einem echten Spiel mit Millionen Dreiecken ist der Abstand viel größer.

## Wann du es nutzt

- **Für die meisten** ist SSR auf Mittel oder Hoch der beste Kompromiss.
- **In nassen Städten und Räumen voller Glas** fallen Spiegelungen auf, dort lohnt sich Raytracing, wenn du FPS übrig hast.
- **In Wäldern und Wüsten** glänzt fast nichts. Senke die Einstellung, und du siehst kaum einen Unterschied.
- **In kompetitiven Spielen** stell sie auf Niedrig. Eine Spiegelung hilft selten, kostet aber FPS.
- **Flimmern Spiegelungen oder verschwinden sie, während du die Kamera drehst**, ist das die normale Schwäche von SSR und kein Defekt deiner Karte.
