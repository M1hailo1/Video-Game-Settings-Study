## Was es ist

Ein Monitor ändert sein Bild nicht auf einmal. Er zeichnet es Zeile für Zeile von oben nach unten, und das mit fester Häufigkeit: 60-mal pro Sekunde auf einem 60-Hz-Monitor, 144-mal auf einem mit 144 Hz. Die Grafikkarte arbeitet in ihrem eigenen Tempo und wird mit Bildern fertig, wann sie eben kann.

Kommt ein neues Bild an, während der Monitor gerade in der Mitte ist, zeigt die obere Hälfte das alte und die untere das neue Bild. Bewegt sich die Kamera schnell, passen die beiden Hälften nicht zusammen, und das Bild sieht zerschnitten aus. Das nennt man **Tearing**.

**V-Sync** (vertikale Synchronisation) lässt die Grafikkarte warten: Ein neues Bild darf erst erscheinen, wenn der Monitor oben mit einem neuen Bild beginnt. Das Tearing verschwindet, aber das Warten kostet etwas Reaktionsfreude und manchmal viele FPS.

## Wie es funktioniert

Die Grafikkarte hält mindestens zwei Bilder im Speicher. Der Monitor liest den **Front Buffer**, während das nächste Bild in den **Back Buffer** gezeichnet wird. Ist es fertig, tauschen die beiden. V-Sync entscheidet, wann getauscht werden darf.

- **Aus.** Es wird getauscht, sobald das Bild fertig ist, egal wo der Monitor gerade ist. Jedes Bild erscheint so früh wie möglich, aber fast jeder Tausch hinterlässt einen Riss.
- **An.** Der Tausch wartet auf die kurze Pause zwischen zwei Bildwechseln (**Vertical Blank**). Jeder Bildwechsel zeigt ein ganzes Bild.
- **Adaptiv.** Verhält sich wie An, solange das Spiel mit dem Monitor mithält. Ist ein Bild zu spät, wird es sofort gezeigt, mit einem Riss, statt auf den nächsten Bildwechsel zu warten.

**Warum die FPS auf die Hälfte fallen können.** Mit zwei Puffern hat die Grafikkarte nichts, wohin sie zeichnen könnte, solange ein fertiges Bild wartet. Angenommen, der Monitor wechselt alle 16,7 ms das Bild, und ein Bild braucht 18 ms. Es verpasst seinen Bildwechsel um Haaresbreite, wartet auf den nächsten und erscheint nach 33,3 ms. Ein Spiel, das mit 55 FPS laufen könnte, läuft nun mit 30. Stell die Demo auf 60 Hz und 55 FPS und wechsle zwischen An und Adaptiv, um es zu sehen.

**Dreifachpufferung** (Triple Buffering) fügt ein drittes Bild hinzu, sodass die Karte schon am nächsten arbeiten kann, während das fertige wartet. Die FPS fallen nicht mehr direkt auf die Hälfte, aber manche Bilder bleiben länger stehen als andere, sodass die Bewegung ungleichmäßig wirken kann. Außerdem braucht es etwas mehr Speicher. Die Demo benutzt zwei Puffer.

**Variable Bildwiederholrate** (G-Sync, FreeSync, VRR) dreht die Idee um: Der Monitor wartet auf die Grafikkarte. Er beginnt einen neuen Bildwechsel, wenn ein Bild fertig ist, deshalb gibt es kein Tearing und fast kein Warten. Das klappt nur im Bereich des Monitors, zum Beispiel von 48 bis 144 Hz.

**Die Demo** zeichnet das Tearing selbst, auf einem simulierten Monitor. Dein echter Browser ist immer mit deinem echten Monitor synchronisiert, deshalb lässt sich echtes Tearing auf einer Webseite nicht zeigen. In Zeitlupe ist die weiße Linie die Stelle, an der der Monitor gerade zeichnet, der Streifen links zeigt, aus welchem Bild jeder Teil stammt, und die roten Pfeile rechts markieren die Risse.

## Leistungskosten

V-Sync macht fast keine zusätzliche Arbeit, ändert aber, wie viele Bilder du siehst:

| Das Spiel könnte laufen mit | V-Sync aus | V-Sync an, 60 Hz | Adaptiv, 60 Hz |
| --------------------------- | ---------- | ---------------- | -------------- |
| 120 FPS                     | 120        | 60               | 60             |
| 60 FPS                      | 60         | 60               | 60             |
| 55 FPS                      | 55         | 30               | 55             |
| 35 FPS                      | 35         | 30               | 35             |

Dazu kommt **Eingabeverzögerung**: Das Spiel liest deine Maus am Anfang eines Bildes, und das fertige Bild wartet dann darauf, gezeigt zu werden. Bei 60 Hz sind das meist bis zu einem Bildwechsel (16,7 ms), und mehr in Spielen, die mehrere Bilder im Voraus aufreihen. Je schneller der Monitor, desto kürzer das Warten. Dafür ruht sich die Karte beim Warten aus, verbraucht also weniger Strom und bleibt kühler und leiser.

## Wann du es nutzt

- **Monitor mit G-Sync, FreeSync oder VRR:** Schalte zuerst das ein. Viele Spieler lassen V-Sync dann im Treiber an und begrenzen die FPS auf ein paar unter der Bildwiederholrate, damit das Spiel nie den Bereich des Monitors verlässt.
- **Langsamere Spiele mit viel Handlung:** Schalte es ein, wenn deine FPS über der Bildwiederholrate bleiben. Das Bild ist ruhig, und die Verzögerung fällt kaum auf.
- **Kompetitive Shooter:** Schalte es aus. Ein kleiner Riss stört weniger als eine späte Reaktion.
- **FPS, die um die Bildwiederholrate schwanken:** Nimm Adaptiv oder senke die Grafikeinstellungen, bis die FPS darüber bleiben.
- **FPS weit unter der Bildwiederholrate:** Schalte es aus oder begrenze das Spiel auf eine Zahl, die glatt aufgeht, etwa 30 FPS bei 60 Hz.
- **144 Hz und schneller:** Risse gibt es immer noch, aber jeder ist kürzer zu sehen, deshalb bemerken viele Spieler sie nicht mehr.
