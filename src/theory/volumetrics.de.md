## Was es ist

In sauberer Luft siehst du Licht erst, wenn es auf etwas trifft. Sind Nebel, Rauch oder Staub in der Luft, prallt ein Teil des Lichts unterwegs von den winzigen Teilchen ab und erreicht dein Auge. Dann siehst du den **Strahl** selbst: Scheinwerfer im Nebel oder die Sonne durch das Fenster eines staubigen Zimmers.

**Volumetrische Beleuchtung** berechnet dieses Licht in der Luft. Der Name kommt daher, dass nicht nur Oberflächen beleuchtet werden, sondern auch der Raum (das Volumen) dazwischen.

## Wie es funktioniert

### Einfacher Nebel

Die älteste Methode schaut nur auf die Entfernung: Je weiter etwas weg ist, desto mehr Nebelfarbe bekommt es. Das ist fast umsonst und eignet sich gut, um die Ferne zu verbergen. Aber solcher Nebel weiß nicht, wo die Lichter sind, deshalb hat er keine Strahlen. Vergleiche „Einfacher Nebel“ mit „Hoch“ und achte auf die Lampe.

### Schritt für Schritt

Für volumetrischen Nebel schickt das Spiel durch jeden Pixel einen Strahl und geht ihn von der Kamera bis zur ersten Oberfläche entlang. Das heißt **Ray Marching**. An jedem Punkt unterwegs fragt es:

1. Wie dicht ist der Nebel hier?
2. Welche Lichter erreichen diesen Punkt, und welche sind verdeckt?
3. Wie viel von diesem Licht geht zur Kamera?

Alle Punkte zusammengezählt ergeben das Licht, das der Nebel eingefangen hat. Gleichzeitig **verbirgt** der Nebel, was dahinter liegt, deshalb verblassen ferne Dinge.

### Schatten in der Luft

Die zweite Frage ist der Grund, warum die Strahlen echt aussehen. Die Antwort kommt aus der **Schattenkarte**, derselben, die die Schatten auf dem Boden macht. Deshalb hinterlassen Pfosten und Nachtling dunkle Streifen im beleuchteten Nebel. Das Mondlicht in der Demo sieht nur deshalb wie ein Strahl aus, weil es zwischen den Häusern und durch das Gerüst fällt.

### Vorwärtsstreuung

Nebeltröpfchen streuen Licht nicht gleichmäßig in alle Richtungen. Das meiste läuft fast in derselben Richtung weiter. Darum blenden Scheinwerfer im Nebel, wenn sie auf dich zeigen, während der Strahl deiner eigenen Lampe viel schwächer ist. Erhöhe die „Vorwärtsstreuung“ und dreh die Kamera zu den Scheinwerfern hin und von ihnen weg.

### Streifen, Rauschen und Weichzeichnen

Bei wenigen Schritten prüfen alle Pixel dieselben Entfernungen, und du siehst **Streifen** im Nebel. Wähle 8 Schritte und beim Verstecken der Streifen „Nichts“.

Der Trick ist, jeden Pixel an einer etwas anderen Stelle beginnen zu lassen. Aus den Streifen wird dann **Rauschen**, und das lässt sich leicht entfernen, indem man Nachbarpixel mittelt. Gemittelt wird nur zwischen Pixeln in ähnlicher Entfernung, damit der Nebel nicht über Kanten läuft. Viele Spiele nutzen auch frühere Bilder, deshalb zieht der Nebel hinter einem schnellen Licht manchmal eine Spur.

### Niedrigere Auflösung

Nebel hat keine scharfen Details, deshalb wird er meist in halber oder viertel Auflösung berechnet und dann vergrößert. Halbe Breite und halbe Höhe bedeuten viermal weniger Pixel und viermal weniger Arbeit. Den Preis siehst du an dünnen Objekten vor einem Strahl.

## Wie Spiele es nennen

- **Volumetrische Beleuchtung**, **Volumetrischer Nebel** oder einfach **Volumetrie** sind die häufigsten Namen.
- **God Rays** und **Lichtschächte** (Light Shafts) sind meist Sonnenstrahlen. In älteren Spielen sind sie oft nur ein Effekt auf dem Bild: Helle Pixel werden von der Sonne aus zum Rand hin verwischt. Sobald die Sonne das Bild verlässt, verschwinden die Strahlen.
- **Froxel-Nebel** ist die Art, wie viele moderne Engines es machen. Der Raum vor der Kamera wird in ein 3D-Gitter geteilt, das Licht wird für jede Zelle einmal berechnet, und die Pixel lesen dann nur noch das Gitter.

## Leistungskosten

Mittel bis hoch auf der Grafikkarte. Sie hängen ab von:

- **der Zahl der Schritte:** doppelt so viele Schritte, doppelt so viel Arbeit
- **der Auflösung des Nebels,** sie ist deshalb der Hauptunterschied zwischen den Qualitätsstufen
- **der Zahl der Lichter mit Schatten:** Jedes wird an jedem Punkt geprüft

In der Demo prüft „Niedrig“ sechzehnmal weniger Punkte als „Hoch“. Die Zahl der Punkte pro Bild steht unten in den Optionen.

## Wann du es nutzt

- **In Horrorspielen und Spielen mit viel Atmosphäre** lass es an. Nebel und Licht gehören dort zur Geschichte.
- **Fehlen dir FPS**, stell es auf Niedrig oder Mittel, bevor du es ausschaltest. Die Strahlen bleiben, und du sparst den größten Teil der Kosten.
- **In kompetitiven Spielen** nimm die niedrigste Stufe: Strahlen und Rauch können einen Gegner verbergen. Manche Spiele lassen den Nebel deshalb nicht ganz abschalten, damit niemand einen Vorteil hat.
- **Siehst du Körnung oder Flackern im Nebel**, kommt das von zu wenigen Schritten. Eine höhere Stufe verringert es.
