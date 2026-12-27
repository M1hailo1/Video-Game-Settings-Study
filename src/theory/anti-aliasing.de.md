## Was es ist

Ein Bildschirm ist ein Raster aus quadratischen Pixeln, und jeder Pixel kann nur eine Farbe zeigen. Läuft die Kante eines Objekts schräg über dieses Raster, muss sich jeder Pixel auf ihr entscheiden: Gehört er zum Objekt oder zum Hintergrund? Heraus kommt eine Treppe aus harten Stufen statt einer sauberen Linie. Diese Stufen heißen **Treppchen** oder _Jaggies_, und der Effekt heißt **Aliasing**.

In Bewegung wird Aliasing schlimmer. Bewegt sich ein Objekt oder die Kamera, springen die Stufen von Pixel zu Pixel, sodass Kanten zu kriechen scheinen und dünne Objekte (Drähte, Zäune, Gras, ferne Geländer) flimmern oder in Striche zerfallen. In vielen Spielen lenkt dieses Flimmern mehr ab als die Treppchen selbst.

**Kantenglättung** (Anti-Aliasing, AA) ist der Name für alle Techniken, die diese Stufen verbergen. Spiele bieten meist mehrere davon an, unter Kürzeln wie FXAA, SMAA, MSAA oder TAA.

## Wie es funktioniert

Die Wurzel des Problems ist, dass ein Pixel nur an **einem Punkt** geprüft wird, in seiner Mitte. Was diesen Punkt bedeckt, bestimmt die Farbe des ganzen Pixels. Alle Verfahren prüfen entweder mehr Punkte pro Pixel oder raten, was mehr Punkte gezeigt hätten.

**Supersampling (SSAA)** ist das einfachste und beste: Man zeichnet das ganze Bild in höherer Auflösung (zum Beispiel mit 4-mal so vielen Pixeln) und mittelt es herunter. Jeder Pixel bekommt mehrere Samples, sodass aus Kanten weiche Übergänge werden. Es ist auch das teuerste, deshalb lebt es vor allem als Renderskalierung über 100 % weiter (siehe die Seite zur Auflösung).

**MSAA (Multisample AA)** ist eine clevere Abkürzung, die Grafikkarten in Hardware beherrschen. Es prüft 2, 4 oder 8 Punkte pro Pixel, um herauszufinden, _wie viel_ vom Pixel ein Dreieck bedeckt, berechnet das Licht aber trotzdem nur einmal pro Pixel. Zusätzliche Arbeit fällt also nur an den Kanten von Objekten an. Die Schwächen: Es kann keine Kanten glätten, die aus dem Inneren einer Textur kommen (wie der Maschendrahtzaun in der Demo, der ein flaches Bild mit ausgeschnittenen Löchern ist), und es hilft nicht bei glänzenden, flimmernden Lichtpunkten. Außerdem verträgt es sich schlecht mit _Deferred Rendering_, einer Technik, die die meisten modernen Spiele nutzen, und verschwindet deshalb aus neuen Spielen.

**FXAA (Fast Approximate AA)** arbeitet stattdessen am fertigen Bild. Es sucht Stellen, an denen sich die Helligkeit stark ändert, und zeichnet entlang davon weich. Es ist extrem billig und wirkt auf alles, auch auf den Zaun, kann aber eine gezackte Kante nicht von einem feinen Detail unterscheiden und macht deshalb auch Text und Texturen weicher.

**SMAA (Subpixel Morphological AA)** arbeitet ebenfalls am fertigen Bild, ist aber klüger: Es erkennt die Formen der Stufen (L, Z und U) und mischt nur dort, wo wirklich eine Kante ist. Das Ergebnis ist sauberer und weniger unscharf als bei FXAA, bei etwas höheren Kosten.

**TAA (Temporal AA)** verteilt die zusätzlichen Samples über die **Zeit**. In jedem Bild verschiebt sich die Kamera um einen winzigen Bruchteil eines Pixels (_Jitter_), sodass jedes Bild in jedem Pixel einen anderen Punkt prüft. Das neue Bild wird mit dem vorigen Ergebnis gemischt, und nach ein paar Bildern hat jeder Pixel viele Samples gemittelt, fast wie beim Supersampling, und fast ohne Kosten. Schwierig wird es bei Bewegung: Bewegt sich etwas, zeigen es die alten Bilder an einer anderen Stelle. Spiele nutzen _Bewegungsvektoren_ (wie weit sich jeder Pixel bewegt hat), um Objekten zu folgen, und werfen alte Farben weg, die nicht mehr passen. Klappt das nicht, entsteht **Ghosting** (schwache Schlieren hinter bewegten Objekten), und das Bild wird insgesamt weicher. Das TAA der Demo hat keine Bewegungsvektoren und verschmiert die Windmühle deshalb stärker, als es ein Spiel tun würde.

TAA ist die Grundlage moderner **Upscaler** (DLSS, FSR, XeSS): Sie nutzen denselben verschobenen Verlauf, um aus einem kleineren Bild ein scharfes zu bauen. In vielen neuen Spielen _ist_ der Upscaler die Kantenglättung. Sie haben ihre eigene Seite.

## Leistungskosten

| Verfahren    | Kosten                     | Qualität                                                 |
| ------------ | -------------------------- | -------------------------------------------------------- |
| Aus          | keine                      | gezackte, flimmernde Kanten                              |
| FXAA         | sehr niedrig               | glatte Kanten, aber das ganze Bild wird weich            |
| SMAA         | niedrig                    | saubere Kanten, wenig Unschärfe, hilft nicht in Bewegung |
| TAA          | niedrig                    | sehr glatt, auch in Bewegung; weich, mit Ghosting        |
| MSAA 2x-8x   | mittel bis hoch            | scharfe, saubere Objektkanten; wirkt nicht auf Texturen  |
| SSAA / 200 % | sehr hoch (4-fache Arbeit) | das beste, glättet alles                                 |

Die Kosten von MSAA wachsen mit der Zahl der Samples und mit der Auflösung, weil die Grafikkarte jedes Sample speichern muss: 8x bedeutet den achtfachen Speicher für das Bild. FXAA, SMAA und TAA kosten in jeder Einstellung etwa gleich viel, auf einer modernen Grafikkarte den Bruchteil einer Millisekunde. Beobachte in der Demo die Zeit pro Bild, während du die Verfahren wechselst (mit ausgeschaltetem Pixel-Zoom, um die echten Kosten zu sehen).

## Wann du es nutzt

- **Nimm TAA** (oder den Upscaler des Spiels: DLSS, FSR oder XeSS) in den meisten modernen Spielen. Sie sind oft darauf ausgelegt: Haare, Laub und manche Lichteffekte sollen von TAA geglättet werden und sehen ohne es kaputt aus. Ist das Bild zu weich, such nach einem Regler **Schärfen**.
- **Nimm MSAA 4x** in älteren oder einfacheren Spielen (und vielen Renn- und VR-Spielen), die es anbieten, wenn deine Grafikkarte es schafft. Es ist die schärfste Möglichkeit.
- **Nimm SMAA**, wenn dich Unschärfe und Ghosting von TAA stören, zum Beispiel in schnellen kompetitiven Shootern. **FXAA** ist die letzte Rettung für schwache Hardware.
- **Schalte sie aus** nur auf sehr hoch aufgelösten Bildschirmen (4K auf einem kleinen Monitor), wo die Pixel so klein sind, dass man die Stufen kaum sieht, oder wenn du wirklich jedes Bild brauchst.
- **Stapel keine Verfahren** ohne Grund: FXAA zusätzlich zu TAA macht das Bild nur noch weicher.
