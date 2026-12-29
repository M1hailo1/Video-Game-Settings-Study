## Was es ist

Dein Bildschirm ist ein Raster aus winzigen Punkten, den **Pixeln**. Ein Monitor mit 1920×1080 (Full HD) hat etwa 2 Millionen davon, einer mit 3840×2160 (4K) über 8 Millionen. Für jeden einzelnen muss das Spiel in jedem Bild eine Farbe ausrechnen.

Die **Auflösung** ist die Größe des Bildes, das das Spiel ausgibt. Mit der **Renderskalierung** (auch _Auflösungsskalierung_ oder _3D-Auflösung_) zeichnet das Spiel die 3D-Welt in einer anderen Größe, meist in Prozent angegeben:

- **100 %**: Die Welt wird in der eigenen (_nativen_) Auflösung deines Bildschirms gezeichnet. Ein gezeichneter Pixel für jeden Bildschirmpixel.
- **Unter 100 %**: Die Welt wird kleiner gezeichnet und dann auf den Bildschirm gestreckt. Bei 50 % auf einem 1080p-Bildschirm zeichnet das Spiel nur 960×540.
- **Über 100 %**: Die Welt wird größer gezeichnet, als dein Bildschirm ist, und dann verkleinert. Das heißt **Supersampling**.

Die meisten Spiele lassen Menüs und HUD in nativer Auflösung, damit Text lesbar bleibt, auch wenn die 3D-Welt unscharf ist.

## Wie es funktioniert

Ein Bild zu zeichnen besteht aus zwei großen Teilen: die Formen der Objekte zu verarbeiten (Geometrie) und jeden Pixel zu färben, den sie bedecken (Shading). Das Shading kostet meistens am meisten, weil Licht, Schatten und Texturen **pro Pixel** berechnet werden.

Sinkt die Renderskalierung, muss die Grafikkarte weniger Pixel färben. Das fertige kleine Bild wird dann auf die Größe des Bildschirms **hochskaliert**. Am einfachsten geht das, indem man benachbarte Pixel mischt (_bilineare Filterung_, die Option „Weich“ in der Demo). Das sieht weich aus. Die andere einfache Möglichkeit ist, jeden Pixel nur größer zu machen („Scharf“). Das erhält harte Kanten, wirkt aber klobig. Kleine Details können ganz verschwinden: In der Demo trifft es zuerst die unteren Zeilen der Sehtafel und die dünnen Kabel unter der Decke.

Supersampling macht das Gegenteil. Die Grafikkarte zeichnet zum Beispiel 4 Pixel für jeden Bildschirmpixel und bildet daraus den Durchschnitt. Kanten und dünne Linien werden sehr glatt, deshalb ist es eine der ältesten und schönsten Formen der Kantenglättung.

Moderne Upscaler wie **DLSS**, **FSR** und **XeSS** sind eine viel klügere Art des Hochskalierens. Sie nutzen Informationen aus vorigen Bildern (und teilweise KI), um Details zu rekonstruieren, sodass eine Renderskalierung von 67 % fast wie nativ aussehen kann. Sie haben ihre eigene Seite.

## Leistungskosten

Die Zahl der Pixel wächst mit dem **Quadrat** der Skalierung, weil sich Breite und Höhe ändern:

| Renderskalierung | Zu zeichnende Pixel |
| ---------------- | ------------------- |
| 50 %             | 25 %                |
| 75 %             | etwa 56 %           |
| 100 %            | 100 %               |
| 150 %            | 225 %               |
| 200 %            | 400 %               |

50 % Renderskalierung bedeuten also nur ein Viertel der Arbeit und 200 % das Vierfache. In der Praxis ändern sich die FPS nicht genau so stark, weil ein Teil der Arbeit (Geometrie, Spiellogik, die Seite des Prozessors) nicht von der Pixelzahl abhängt. Trotzdem ist die Renderskalierung meistens **die einzelne Einstellung mit der größten Wirkung auf die FPS**.

Ändern sich deine FPS kaum, wenn du die Renderskalierung senkst, dann ist nicht die Grafikkarte der Engpass: Der Prozessor (CPU) bremst das Spiel, und auch andere Einstellungen helfen dann wenig.

## Wann du es nutzt

- **Senke sie**, wenn ein Spiel zu langsam läuft und nichts anderes hilft. Versuch zuerst 75 bis 85 %: Auf einem hochauflösenden Bildschirm fällt die Unschärfe oft kaum auf.
- **Nimm lieber einen Upscaler** (DLSS / FSR / XeSS) als eine einfache niedrige Renderskalierung, wenn das Spiel einen hat. Er bringt ähnlich viel Tempo bei deutlich besserem Bild.
- **Erhöhe sie über 100 %**, wenn deine Grafikkarte Reserven hat, zum Beispiel in älteren Spielen. Das beseitigt Treppen und Flimmern besser als die meisten Arten der Kantenglättung.
- **Lass die Ausgabeauflösung nativ.** Stellst du das Spiel selbst auf eine niedrigere Auflösung als deinen Monitor, streckt der Monitor das Bild. Das sieht oft schlechter aus als eine niedrigere Renderskalierung, weil auch Menüs und Text unscharf werden.
