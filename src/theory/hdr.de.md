## Was es ist

**HDR** (High Dynamic Range) ist ein Bild mit einem viel größeren Abstand zwischen dem dunkelsten und dem hellsten Teil. Die Sonne, eine Explosion oder ein Neonschild können wirklich heller sein als eine weiße Wand, statt dass alles Helle gleich weiß endet. Das gewöhnliche Bild, das wir gewohnt sind, heißt **SDR** (Standard Dynamic Range).

HDR ist nicht nur eine Einstellung im Spiel. Die ganze Kette muss es können: das Spiel, das Betriebssystem, das Kabel und vor allem **der Bildschirm**. Ist der Bildschirm nicht gut genug, kann HDR schlechter aussehen als ohne.

## Wie es funktioniert

### Nits

Die Helligkeit eines Bildschirms misst man in **Nits** (Candela pro Quadratmeter). Ein gewöhnlicher Monitor schafft meist 250 bis 400 Nits, die hellsten Stellen eines guten HDR-Bildschirms 1000 und mehr. Die echte Welt geht viel weiter: Eine sonnenbeschienene Wolke hat rund 10.000 Nits, die Sonne über eine Milliarde.

SDR sagt nicht, wie viele Nits etwas haben soll. Es schickt nur eine Zahl von 0 bis 255, wobei 255 heißt „so weiß, wie der Bildschirm kann“. HDR benutzt meist eine Kurve namens **PQ**, bei der jede Zahl eine genaue Menge Nits bedeutet, bis 10.000.

### Tone Mapping

Ein Spiel rechnet intern mit riesigen Lichtunterschieden, auch wenn HDR aus ist. Bevor es das Bild zeigt, muss es sie in das hineindrücken, was der Bildschirm kann. Das heißt **Tone Mapping**.

Bei SDR ist sehr wenig Platz, deshalb wird alles Helle nahe Weiß zusammengedrückt. In der Demo verlierst du die Formen der Wolken um die Sonne, und die Neonschilder werden blass, weil jede Farbe schon nahe an ihrem Maximum ist. Mit HDR ist oben mehr Platz, sodass das Spiel nur die allerhellsten Stellen zusammendrücken muss.

Je weniger dein Bildschirm kann, desto früher muss das Zusammendrücken beginnen. Deshalb fragen Spiele nach der **Spitzenhelligkeit** deines Bildschirms. Gibst du zu viel an, werden die hellsten Stellen zu einem einzigen weißen Fleck. Gibst du zu wenig an, verschenkst du, wofür du bezahlt hast.

### Papierweiß

**Papierweiß** (Paper White) ist die Helligkeit einer gewöhnlichen weißen Fläche, etwa eines Blatts Papier, und meist auch die der Oberfläche. Rund 200 Nits passen in die meisten Zimmer. Ist der Wert zu hoch, blenden die Menüs, und die Sonne sticht nicht mehr hervor. In manchen Spielen ändert der Regler nur die Oberfläche, wie in unserer Demo, in anderen hellt er das ganze Bild auf.

### Mehr Farben und mehr Stufen

Mit HDR kommen meist noch zwei Dinge:

- **Ein größerer Farbraum.** Rot, Grün und Blau können satter sein als gewöhnliche (sRGB).
- **10 Bit pro Farbe** statt 8, also 1024 Stufen statt 256. Sonst sähe man Streifen im Himmel, weil gleich viele Stufen einen viel größeren Bereich abdecken müssten.

Beides siehst du in unserer Demo nicht, weil sie ein gewöhnliches Bild zeigt.

### HDR10, HDR10+ und Dolby Vision

Das sind Formate, in denen das Bild gesendet wird. **HDR10** ist die Grundlage, und fast alles unterstützt es. **HDR10+** und **Dolby Vision** schicken auch Angaben zu jeder Szene mit, sodass sich der Bildschirm besser anpassen kann.

### Warum HDR manchmal schlecht aussieht

Auf billigen Monitoren steht oft „HDR“, nur weil sie das Signal annehmen. Das Siegel **DisplayHDR 400** verlangt keine in Zonen geteilte Hintergrundbeleuchtung. Soll die Sonne leuchten, wird deshalb der ganze Bildschirm heller, und Schwarz wird grau. Für echtes HDR brauchst du **OLED**, wo jeder Pixel selbst leuchtet, oder einen Bildschirm mit vielen Beleuchtungszonen (**Mini LED**).

### Über diese Demo

Ein gewöhnliches Webbild kann auf einem SDR-Bildschirm kein echtes HDR zeigen, deshalb ist das eine **Simulation**. Weiß auf deinem Bildschirm steht hier für 2000 Nits, alles erscheint also dunkler, als es wirklich ist, und SDR-Weiß wirkt hellgrau. Die Verhältnisse zwischen den Optionen sind so berechnet wie in einem Spiel. Schalte die Helligkeitskarte ein, um zu sehen, wie viele Nits jede Stelle hat.

## Leistungskosten

Sehr gering. Das Spiel berechnet das Licht ohnehin in einem großen Bereich, also ändert sich nur der letzte Schritt. Das fertige Bild kann etwas mehr Speicher brauchen. Der Unterschied ist meist zu klein, um aufzufallen.

Etwas mehr kosten können Verfahren, die ein SDR-Spiel in HDR **umwandeln**, besonders solche mit KI wie RTX HDR. Auto HDR in Windows ist billiger.

## Wann du es nutzt

- **Hast du einen OLED-, Mini-LED-Bildschirm oder einen Fernseher mit gutem HDR**, schalte es ein. Es ist eine der größten Verbesserungen des Bildes, die kaum Leistung kostet.
- **Steht auf deinem Monitor nur „HDR“ oder DisplayHDR 400**, vergleiche beides. SDR sieht dort oft besser aus.
- **Schalte HDR zuerst in Windows ein**, dann im Spiel. Viele Spiele bieten die Option sonst gar nicht an.
- **Mach die Kalibrierung.** Für Windows gibt es die kostenlose App Windows HDR Calibration, und viele Spiele haben ihr eigenes Kalibrierungsbild. Gib die echte Spitzenhelligkeit deines Bildschirms an.
- **Ist das Bild blass und grau**, ist HDR wahrscheinlich nur an einer Stelle an, zum Beispiel in Windows, aber nicht im Spiel.
- **In kompetitiven Spielen** lassen viele es aus, weil sie jedes Mal dasselbe Bild und gut einsehbare dunkle Stellen wollen.
