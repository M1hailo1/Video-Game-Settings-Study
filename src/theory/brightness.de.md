## Was es ist

Beim ersten Start zeigen viele Spiele einen schwarzen Bildschirm mit einem Logo und sagen: „Beweg den Regler, bis das Logo kaum noch sichtbar ist.“ Sie fragen, weil jeder Bildschirm anders ist und das Licht in jedem Zimmer auch. Eine Szene, die für den Künstler im Studio geheimnisvoll dunkel ist, kann auf deinem Monitor einfach ein schwarzes Rechteck sein.

Der Regler heißt meist **Helligkeit** oder **Gamma**, und die Namen werden oft verwechselt: Was in einem Spiel Helligkeit heißt, ist fast immer Gamma. Der Unterschied ist wichtig, weil beide nicht dasselbe mit dem Bild machen. Manche Spiele bieten auch **Kontrast** an.

## Wie es funktioniert

Jeder Pixel hat einen Ton zwischen 0 (Schwarz) und 1 (Weiß). Diese Einstellungen ändern die Zahl, kurz bevor das Bild an den Monitor geht. Das Diagramm in der Demo zeigt es: Unten steht der Ton, den das Spiel gezeichnet hat, links steht, was daraus wird. Die gestrichelte Linie bedeutet „keine Änderung“.

### Gamma

Gamma potenziert den Ton. Schwarz (0) und Weiß (1) bleiben, wo sie sind, und alles **dazwischen** wandert. Bei höherem Gamma biegt sich die Linie nach oben, und dunkle Töne werden am stärksten aufgehellt: Du siehst in die Schatten hinein, und der Himmel brennt nicht aus.

Der Name stammt von den alten Röhrenmonitoren. Schickte man ihnen das halbe Signal, gaben sie nicht das halbe Licht ab, sondern nur etwa ein Fünftel, weil das Licht dem Signal hoch etwa **2,2** folgte. Seitdem werden Bilder so gespeichert, dass das berücksichtigt ist. Es stellte sich auch als nützlich heraus, denn unsere Augen unterscheiden dunkle Töne viel besser als helle, also bekommen die dunklen mehr der 256 Stufen.

In der Demo heißt 1 „keine Änderung“, und eine höhere Zahl ist heller. Manche Spiele zeigen stattdessen den Wert des Monitors, meist 2,2, und dort kann eine höhere Zahl ein **dunkleres** Bild bedeuten. Am besten vertraust du deinen Augen.

### Helligkeit

Echte Helligkeit addiert zu jedem Ton gleich viel, sodass die ganze Linie nach oben oder unten wandert. Schwarz ist nicht mehr schwarz, sondern grau, und die hellsten Töne stoßen an die Decke: Alles, was über 1 läge, wird zum selben Weiß, und die Wolken in der Türöffnung verschwinden. Das heißt **Clipping**. In der anderen Richtung passiert dasselbe mit dunklen Tönen, die zu reinem Schwarz werden.

### Kontrast

Kontrast rückt die Töne von der Mitte weg: Dunkle werden dunkler, helle heller. Ein wenig davon macht das Bild lebendiger, viel davon schneidet beide Enden ab. Unter 100 % wird alles grau und flach.

Die Zahlen unter den Optionen zeigen, wie viele Pixel an jedem Ende verloren gingen. Ein Detail, das in reinem Schwarz oder reinem Weiß gelandet ist, holt später nichts mehr zurück, auch nicht der Monitor.

### Warum das Zimmer zählt

Ein Bildschirm kann nichts Dunkleres zeigen als das Licht, das er spiegelt. In einem dunklen Zimmer ist Schwarz wirklich schwarz. Scheint die Sonne auf den Bildschirm, überdeckt die Spiegelung die dunkelsten Töne und damit alles, was in den Schatten steckt. Wähle in der Demo „Sonnig“ und versuch, alle drei Wachen zu finden. Deshalb ist eine Einstellung, die nachts perfekt passt, tagsüber zu dunkel.

### Wie die Kalibrierung funktioniert

Das Logo ist in einem Ton knapp über Schwarz gezeichnet. Siehst du es nicht, verschlucken Bildschirm und Zimmer die dunklen Töne, also muss das Gamma hoch. Siehst du es deutlich, sind die Schatten zu hell, und das Spiel verliert seine Stimmung. „Kaum sichtbar“ ist der Punkt, an dem nichts verloren geht und Schwarz trotzdem schwarz bleibt.

## Leistungskosten

Keine. Es ist eine winzige Rechnung pro Pixel, die das Spiel ohnehin macht, wenn es das Bild für den Bildschirm vorbereitet. Keine Einstellung hier ändert die Bildrate.

Der einzige Preis ist Qualität, und auch nur, wenn du es übertreibst. Ein gewöhnlicher Bildschirm hat 256 Stufen pro Farbe, deshalb können in stark aufgehellten dunklen Bereichen Streifen erscheinen (**Banding**), weil wenige Stufen über einen weiten Bereich gestreckt wurden.

## Wann du es nutzt

- **Stell zuerst den Monitor ein**, dann das Spiel. Ist der Monitor selbst schlecht eingestellt, sieht jedes Spiel falsch aus.
- **Kalibriere zu der Zeit und bei dem Licht, in dem du meistens spielst**, und wiederhole es, wenn sich das Zimmer ändert.
- **Ist es zu dunkel, erhöhe das Gamma**, nicht die Helligkeit. Du siehst in die Schatten, ohne dass Schwarz zu Grau wird.
- **In kompetitiven Spielen** stellen viele das Gamma höher, als der Künstler wollte, damit sich niemand im Dunkeln verstecken kann. Es sieht schlechter aus, hilft aber.
- **In Horrorspielen** widersteh der Versuchung. Die Dunkelheit gehört zum Spiel, und mit hohem Gamma wird aus einem gruseligen Keller ein grauer Flur.
- **Hast du HDR eingeschaltet**, gelten diese Einstellungen oft nicht, und das Spiel hat eigene für HDR.
