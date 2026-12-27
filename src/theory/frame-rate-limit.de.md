## Was es ist

Ohne Limit macht die Grafikkarte so viele Bilder, wie sie kann. Kaum ist eines fertig, beginnt sie das nächste, auch wenn dein Monitor die meisten davon nie zeigen wird. Die Karte arbeitet dann die ganze Zeit mit voller Leistung, wird heiß, und ihre Lüfter werden laut.

Ein **FPS-Limit** (Bildratenbegrenzung) legt fest, wie viele Bilder pro Sekunde das Spiel höchstens machen darf. Ist ein Bild früher fertig, ruht sich die Karte aus, bis es Zeit für das nächste ist.

Es klingt seltsam, weniger Bilder zu verlangen, aber mit einem Limit fühlt sich ein Spiel oft **besser** an. Gleichmäßige 60 FPS können flüssiger wirken als eine Zahl, die ständig zwischen 60 und 110 springt.

## Wie es funktioniert

Das Spiel teilt eine Sekunde durch das Limit und weiß so, wie lange ein Bild dauern soll:

| Limit   | Zeit pro Bild |
| ------- | ------------- |
| 30 FPS  | 33,3 ms       |
| 60 FPS  | 16,7 ms       |
| 120 FPS | 8,3 ms        |
| 144 FPS | 6,9 ms        |
| 240 FPS | 4,2 ms        |

Liegt das Limit bei 60 und ein Bild ist nach 10 ms fertig, wartet das Spiel die restlichen 6,7 ms. Braucht das Bild 20 ms, gibt es nichts zu warten. Ein Limit kann das Spiel nur bremsen, nie beschleunigen, deshalb bewirkt eines, das höher liegt, als deine Karte schafft, gar nichts.

**Frame Pacing.** Flüssig ist nicht nur eine Frage, wie viele Bilder es gibt, sondern auch, wie gleichmäßig sie ankommen. Das Diagramm in der Demo zeigt, wie lange jedes Bild gedauert hat. Ohne Limit springt die Linie, weil jeder Ausblick etwas leichter oder schwerer zu zeichnen ist. Mit einem Limit, das die Karte immer halten kann, ist die Linie flach.

**1 % Low.** Der Durchschnitt verbirgt kurze Einbrüche. Deshalb zeigen Tests auch die FPS während der langsamsten 1 % der Bilder. Je näher sie am Durchschnitt liegen, desto gleichmäßiger läuft das Spiel. Ein gutes Limit bringt die beiden Zahlen zusammen.

**Wo sich das Limit einstellen lässt:**

- **Im Spiel.** Meist die beste Wahl, weil das Spiel warten kann, bevor es Maus und Tastatur liest, und die Verzögerung so gering bleibt.
- **Im Grafiktreiber** oder in einem eigenen Programm. Funktioniert bei fast jedem Spiel, bringt aber oft etwas mehr Verzögerung.

**Ein Limit ist kein V-Sync.** V-Sync richtet die Bilder an den Bildwechseln des Monitors aus. Ein Limit zählt nur Zeit und beseitigt deshalb allein kein Tearing.

**Die Demo** simuliert die Grafikkarte. Stromverbrauch und Temperatur sind erfundene, aber realistische Zahlen, keine Messwerte deines Computers, und die FPS-Anzeige in der Ecke gehört zur Webseite, nicht zum Spiel auf dem Monitor. Die Fahrt dauert 8 Sekunden: erst freies Feld, dann ein Wald, der fast doppelt so viel Arbeit macht. Dein echter Monitor kann nicht mehr zeigen als seine eigene Bildwiederholrate, auf einem 60-Hz-Monitor siehst du also keinen Unterschied zwischen 60 und 144.

## Leistungskosten

Das Limit selbst kostet nichts und erspart der Karte Arbeit, die du nicht sehen würdest. Weniger Arbeit heißt weniger Strom, weniger Hitze und leisere Lüfter. Auf einem Laptop hält auch der Akku länger.

Ein niedriges Limit hat aber seinen Preis. Bei 30 FPS bleibt jedes Bild 33 ms stehen, deshalb wirkt schnelle Bewegung ruckelig, und das Spiel reagiert später auf deine Eingabe.

Ist die Karte zu **100 % ausgelastet**, kann sich vor ihr fertige Arbeit stauen, und die Verzögerung wächst. Ein Limit knapp unter dem, was die Karte schafft, lässt ihr etwas Luft, sodass das Spiel schneller reagieren kann, obwohl die FPS niedriger sind.

## Wann du es nutzt

- **Geh von deinem Monitor aus.** Weit über seine Bildwiederholrate hinauszugehen bringt wenig, außer in kompetitiven Spielen.
- **Monitor mit G-Sync, FreeSync oder VRR:** Setz das Limit etwa 3 bis 5 FPS unter die Bildwiederholrate, zum Beispiel 140 auf einem 144-Hz-Monitor. So läuft das Spiel nie über die höchste Rate hinaus, der der Monitor folgen kann.
- **FPS, die stark springen:** Sieh dir die niedrigsten FPS in anspruchsvollen Abschnitten an und setz das Limit in ihre Nähe.
- **Ohne VRR wähle eine Zahl, die in der Bildwiederholrate glatt aufgeht:** 30 oder 60 bei 60 Hz, 48 oder 72 bei 144 Hz. Sonst bleiben manche Bilder länger stehen als andere.
- **Laptop im Akkubetrieb:** Ein Limit von 30 bis 60 FPS macht bei Hitze und Laufzeit viel aus.
- **Kompetitive Shooter:** ein hohes Limit oder keines. Mehr Bilder heißen weniger Verzögerung, sogar über der Bildwiederholrate des Monitors.
- **Menüs:** Werden die Lüfter im Hauptmenü laut, zeichnet das Spiel vielleicht hunderte Male pro Sekunde ein einfaches Bild. Ein Limit behebt das.
