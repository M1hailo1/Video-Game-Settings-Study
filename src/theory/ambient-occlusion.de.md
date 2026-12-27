## Was es ist

Sieh dir eine Zimmerecke an oder den Spalt unter einem Schrank. Dort ist es etwas dunkler, auch wenn keine Lampe einen Schatten hineinwirft. Licht kommt von überall, von Wänden, Boden und Decke zurückgeworfen, aber in enge Stellen gelangt weniger davon.

**Umgebungsverdeckung** (Ambient Occlusion, AO) fügt diese Abdunklung in Spiele ein: in Ecken, in Falten und dort, wo ein Objekt ein anderes berührt. Ohne sie scheinen Möbel etwas über dem Boden zu schweben.

Das ist nicht dasselbe wie **Schatten**. Ein Schatten hat eine klare Ursache, etwa die Sonne oder eine Lampe, und eine Form. Umgebungsverdeckung ist weich, hat keine Richtung und ist auch an einem trüben Tag da.

## Wie es funktioniert

Auszurechnen, wie das Licht wirklich durch ein Zimmer springt, dauert sehr lange. Deshalb nehmen Spiele meist eine Zahl für all dieses Licht und verteilen es gleichmäßig auf alles. Das heißt **Umgebungslicht** und ist der Grund, warum Ecken flach wirken. AO schätzt dann, wie eingeschlossen jeder Punkt ist, und nimmt etwas von diesem Licht weg.

Die meisten Spiele tun das im **Screen Space**: Sie nutzen nur das schon gezeichnete Bild. Zu jedem Pixel kennt die Grafikkarte die **Tiefe**, also wie weit er von der Kamera entfernt ist. Aus der Tiefe der Nachbarpixel kann sie erkennen, ob rund um diesen Punkt etwas aufragt und das Licht verdeckt.

### Die Verfahren

- **SSAO** (Screen Space Ambient Occlusion) wurde 2007 mit _Crysis_ bekannt. Es nimmt zufällige Punkte um jeden Pixel und zählt, wie viele davon hinter etwas liegen. Das ist einfach, hinterlässt aber leicht dunkle Ränder um Objekte, sogar auf einer Wand weit dahinter.
- **HBAO** (Horizon-Based) geht von jedem Pixel in mehrere Richtungen und sucht den **Horizont**: wie steil die Umgebung ansteigt. Je höher der Horizont, desto weniger Licht kommt herein. **HBAO+** von NVIDIA ist eine schnellere und verbesserte Version.
- **GTAO** (Ground Truth) findet den Horizont auf beiden Seiten und berechnet dann genau, wie viel Licht dazwischen passt. Der Name kommt daher, dass es dem korrekten, langsam mit Strahlen berechneten Ergebnis nahekommen will. Viele neuere Spiele nutzen es.

Es gibt auch AO mit **Raytracing** (RTAO), das echte Strahlen durch die Szene schickt. Es sieht auch Objekte, die nicht im Bild sind, kostet aber viel mehr.

### Rauschen und Weichzeichnen

Für ein perfektes Ergebnis bräuchte jeder Pixel Hunderte Tiefenabfragen. Spiele nehmen etwa 8 bis 32, für jeden Pixel in etwas anderer Richtung. Deshalb ist das rohe Bild voller Körner. Es wird dann **weichgezeichnet**, aber nur zwischen Pixeln auf derselben Fläche, damit die Kanten scharf bleiben. Schalte in der Demo bei „Nur Verdeckung“ das Weichzeichnen aus, und du siehst, was darunter liegt.

### Radius und Stärke

Der **Radius** bestimmt, bis wohin Hindernisse zählen. Ein kleiner verdunkelt nur schmale Falten, ein großer das halbe Zimmer. Ist auch die **Stärke** zu hoch, wirkt alles schmutzig, wie mit Kohle nachgezeichnet. Ältere Spiele haben es oft übertrieben.

### Was es nicht sehen kann

Ein Screen-Space-Verfahren kennt nur, was im Bild ist. Verlässt ein Objekt den Bildschirmrand, verschwindet seine Abdunklung mit ihm. Dasselbe gilt für alles, was hinter etwas anderem verborgen ist. Beweg die Kamera so, dass eine Kiste halb aus dem Bild ragt, und achte auf den Boden daneben.

In besseren Spielen und in unserer Demo verringert AO nur das Umgebungslicht. Sieh dir den Sonnenfleck auf dem Boden an: Er bleibt genauso hell. Manche Spiele verdunkeln einfach das ganze fertige Bild, sodass auch sonnige Stellen schmutzige Kanten bekommen.

## Leistungskosten

Niedrig bis mittel. Die Kosten hängen von der Zahl der Pixel und Tiefenabfragen ab, nicht davon, wie komplex die Szene ist, sie wachsen also mit der Auflösung. In 4K gibt es viermal so viele Pixel wie in 1080p.

Deshalb berechnen viele Spiele den Effekt in **halber Auflösung**, also für viermal weniger Pixel, und strecken ihn dann. Den Unterschied sieht man vor allem an dünnen Objekten. Er braucht wenig Grafikspeicher, nur ein paar Bilder in Bildschirmgröße. AO mit Raytracing ist viel teurer.

## Wann du es nutzt

- **Lass sie an.** Für das, was sie kostet, macht sie die Szene deutlich echter.
- **Kannst du das Verfahren wählen**, sind GTAO oder HBAO+ meist besser als einfaches SSAO.
- **Brauchst du mehr FPS**, senke zuerst ihre Qualität. Schalte sie erst ganz am Ende aus, nach Schatten, Spiegelungen und volumetrischem Nebel.
- **In kompetitiven Spielen** schalten viele sie aus, für ein paar FPS mehr und bessere Sicht in dunkle Ecken.
- **Siehst du dunkle Ränder** um Figuren oder Gras, versuch ein anderes Verfahren. Bietet das Spiel keines an, kann eine niedrigere Stufe manchmal sauberer aussehen.
- **Mit globaler Beleuchtung per Raytracing** bewirkt sie oft nichts oder lässt sich nicht wählen, weil die Dunkelheit in den Ecken dort schon mitberechnet wird.
