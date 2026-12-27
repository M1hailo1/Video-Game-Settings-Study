## Was es ist

Moderne Spiele sehen oft etwas weich aus. Kantenglättung, die mehrere Bilder mischt (TAA), verschmiert feine Details, und Upscaling zeichnet das Spiel in niedrigerer Auflösung und streckt es. **Schärfen** versucht, die Klarheit zurückzubringen: Kanten werden deutlicher, und Text, Blätter und Ziegel treten stärker hervor.

Wichtig ist, was es nicht kann. Schärfen stellt verlorene Details nicht wieder her. Es vergrößert nur die Unterschiede zwischen benachbarten Pixeln, und dein Auge liest das als schärferes Bild. Sind die Buchstaben auf einem Schild zu einem grauen Fleck verschmolzen, bekommst du einen kontrastreicheren Fleck.

Im Menü heißt es **Schärfen**, **Schärfe** oder **Bildschärfe**, meist als Regler von 0 bis 100. Du kannst ihm auch als **FidelityFX CAS** begegnen, als Teil der Optionen von DLSS und FSR oder im Treiber der Grafikkarte, wo es in jedem Spiel wirkt.

## Wie es funktioniert

Es ist ein **Nachbearbeitungseffekt**, der jeden Pixel mit seinen Nachbarn vergleicht. Ist der Pixel heller als sie, wird er noch heller, ist er dunkler, wird er noch dunkler. Wo alle Pixel gleich sind, passiert nichts.

### Einfaches Schärfen

Das klassische Rezept hat einen seltsamen Namen, **Unscharf maskieren** (Unsharp Mask), weil es ein unscharfes Bild nutzt, um ein schärferes zu bekommen:

1. Berechne eine leicht unscharfe Version: für jeden Pixel den Durchschnitt aus ihm selbst und den 8 Pixeln ringsum.
2. Zieh sie vom Original ab. Übrig bleibt genau das, was das Weichzeichnen zerstört hat: Kanten und feine Details.
3. Addiere diesen Unterschied, multipliziert mit der **Stärke**, wieder zum Original.

Die Ansicht „Nur die Änderung“ in der Demo zeigt diesen Unterschied: Grau heißt, dass sich nichts ändert, hellere und dunklere Pixel sind die, die das Schärfen verändert.

Das Problem ist, dass es starke Kanten genauso kräftig anhebt wie schwache, obwohl sie es nicht brauchen. Um sie herum entstehen helle und dunkle Umrisse, die **Halos** (oder **Ringing**) heißen. Wähle „Einfach“ und „Hoch“ und sieh dir die Buchstaben unter der Lupe an.

### Adaptives Schärfen

**CAS** (Contrast Adaptive Sharpening), das AMD 2019 für alle frei veröffentlicht hat, prüft zuerst, wie groß der Unterschied rund um einen Pixel schon ist. Für jeden Pixel findet es den dunkelsten und den hellsten Nachbarn und berechnet, wie viel Platz bis Schwarz und Weiß noch bleibt:

- Bei schwachem Kontrast, wie auf Ziegeln oder Stoff, ist viel Platz, also schärft es stark.
- An einer starken Kante, wie schwarzen Buchstaben auf weißem Papier, ist fast kein Platz, also rührt es sie kaum an.

So treten schwache Details hervor, und die Kanten bleiben ohne Halos. In der Version der Demo braucht es nur 5 Zugriffe pro Pixel, also weniger als das einfache Schärfen. Dieses oder ein ähnliches Verfahren steckt heute in den meisten Spielen.

## Leistungskosten

Sehr gering. Es ist ein Durchgang über den Bildschirm mit 5 bis 9 Zugriffen pro Pixel und ohne nennenswerten zusätzlichen Speicher. Auf jeder neueren Grafikkarte ist das ein kleiner Bruchteil einer Millisekunde.

Deshalb ist Schärfen zusammen mit **Upscaling** so beliebt: Mit 67 % der Auflösung in jeder Richtung zu zeichnen heißt weniger als halb so viele Pixel, und das Schärfen gibt einen Teil des scharfen Eindrucks fast umsonst zurück. Stell in der Demo das Ausgangsbild auf 67 % und vergleiche es mit 100 %.

Es hat auch Nebenwirkungen. Es schärft alles, auch Rauschen, Filmkorn und Treppenkanten, ein schlechtes Bild kann also noch unruhiger werden, besonders in Bewegung.

## Wann du es nutzt

- **Mit Upscaling oder TAA** schalte es auf einem niedrigen oder mittleren Wert ein. Dafür ist es gemacht.
- **In nativer Auflösung ohne TAA** brauchst du es meist nicht, das Bild ist schon scharf.
- **Achte auf Halos.** Siehst du helle Umrisse um dunkle Objekte, oder flimmern Blätter und Gras beim Gehen, senke es.
- **Schärfe nicht doppelt.** Schärfen Spiel, Upscaler und Grafiktreiber alle das Bild, wirkt das Ergebnis hart. Lass nur eines davon an.
- **In kompetitiven Spielen** erhöhen es viele, weil sich ferne Gegner besser vom Hintergrund abheben.
- **Zusammen mit Filmkorn** entscheide dich besser für eines, denn Schärfen verstärkt das Rauschen, wenn es nach dem Korn kommt.
