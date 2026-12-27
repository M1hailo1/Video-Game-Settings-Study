## Was es ist

Eine **Textur** ist ein Bild, das um ein 3D-Objekt gelegt ist: die Maserung eines Tisches, die Ziegel einer Wand, das Etikett einer Dose. Die **Texturqualität** bestimmt, wie groß diese Bilder sind. Die Punkte, aus denen sie bestehen, heißen **Texel**, um sie von den Pixeln des Bildschirms zu unterscheiden.

In vielen Spielen halbiert jede Stufe nach unten Breite und Höhe, eine Textur hat dann viermal weniger Texel. So ist es auch in der Demo:

| Stufe   | Größte Textur | Anzahl der Texel | Komprimiert im Speicher |
| ------- | ------------- | ---------------- | ----------------------- |
| Niedrig | 256 × 256     | 65 Tausend       | 43 KB                   |
| Mittel  | 512 × 512     | 262 Tausend      | 171 KB                  |
| Hoch    | 1024 × 1024   | 1 Million        | 683 KB                  |
| Ultra   | 2048 × 2048   | 4,2 Millionen    | 2,7 MB                  |

Große Spiele gehen oft bis 4096 × 4096, und eine Oberfläche braucht meist mehrere Texturen: eine für die Farbe, eine für die kleinen Unebenheiten und eine dafür, wie glänzend sie ist. Bei Tausenden Oberflächen kommen so Gigabytes zusammen.

## Wie es funktioniert

### Warum es die FPS kaum beeinflusst

Jede Textur wird zusammen mit ihren **Mipmaps** gespeichert, einer Kette kleinerer Kopien, jede halb so groß wie die vorige. Für jeden Pixel wählt die Grafikkarte die Kopie, deren Texel etwa so groß sind wie der Pixel. Sie liest daraus nur ein paar Texel, egal wie groß die ganze Textur ist.

Deshalb ist es so einfach, die Einstellung zu senken: Das Spiel **lädt die größten Kopien einfach nicht**. Die Arbeit pro Pixel bleibt fast gleich, nur der Speicher ändert sich.

### Wann du den Unterschied siehst

Mehr Texel helfen nur, wenn der Bildschirm genug Pixel hat, um sie zu zeigen. Ist eine Kiste auf deinem Bildschirm 300 Pixel breit, kann eine Textur mit 2048 Texeln Breite nicht besser aussehen als eine mit 512. Gehst du auf sie zu, bis sie den ganzen Bildschirm füllt, dann schon.

Schalte in der Demo die **Texeldichte** ein:

- **Rot:** zu wenige Texel, einer ist über mehrere Pixel gestreckt, und die Oberfläche wirkt unscharf.
- **Grün:** etwa ein Texel pro Pixel oder etwas mehr, die Textur ist so scharf, wie sie sein kann.
- **Blau:** Die größte Kopie wird gar nicht benutzt. Sie belegt Speicher, aber du siehst sie nicht.

Auch deshalb lohnen sich höhere Texturen in 4K mehr als in 1080p.

### Komprimierung

Ohne Komprimierung braucht jedes Texel 4 Byte. Spiele nutzen Formate, die die Grafikkarte direkt lesen kann, ohne erst die ganze Textur zu entpacken. Die Demo nutzt **BC1**: Jeder Block aus 4 × 4 Texeln speichert nur zwei Farben und dazu für jedes Texel die Wahl zwischen diesen beiden und zwei Zwischenstufen. Das sind 8 Byte statt 64, also **8-mal weniger**.

Der Preis sind kleine Farbfehler, am deutlichsten rund um dünne, bunte Buchstaben. Neuere Spiele nutzen meist **BC7**, das besser aussieht, aber doppelt so viel Speicher braucht wie BC1 (4-mal weniger als unkomprimiert).

### Wenn der Speicher ausgeht

Die Grafikkarte hat ihren eigenen schnellen Speicher (**VRAM**), und die Texturen teilen ihn sich mit allem anderen: 3D-Modellen, Schatten und dem Bild selbst. Ist er voll, wandert der Rest in den gewöhnlichen Arbeitsspeicher des Computers, und den erreicht die Karte über eine viel langsamere Verbindung. Spiele gehen auf zwei Arten damit um:

- **Ruckeln.** Das Spiel wartet, bis die nötige Textur kopiert ist, und das Bild friert für einen Moment ein. Fehlt viel zu viel, bleibt die Bildrate die ganze Zeit niedrig.
- **Streaming.** Das Spiel zeigt sofort eine kleine Kopie und schärft sie nach, wenn die größere ankommt. Das Bild bleibt flüssig, aber Wände und Schilder sind ein, zwei Sekunden unscharf. Ist wirklich zu wenig Speicher da, werden manche nie scharf.

Probier es aus: Wähle Ultra und eine Karte mit 4 GB, stell die Kamera auf Bewegt und wechsle zwischen beiden.

## Leistungskosten

Solange alles hineinpasst, sind die Kosten **fast null**, meist ein, zwei Prozent. Sobald es nicht mehr passt, ist es plötzlich eine der teuersten Einstellungen im Menü. Dazwischen gibt es kaum etwas.

Die Zahlen im Balken unter der Szene sind ein Beispiel, keine Messung aus einem bestimmten Spiel. Im Beispiel brauchen Texturen pro Stufe doppelt so viel Speicher und nicht viermal so viel, weil Spiele nur die nahen geladen halten und nicht jede Textur eine größere Version hat. Als grobe Orientierung für neuere große Spiele:

| Grafikspeicher  | Womit du anfängst                                      |
| --------------- | ------------------------------------------------------ |
| 4 GB            | Niedrig, manchmal Mittel                               |
| 6 GB            | Mittel                                                 |
| 8 GB            | Hoch in 1080p, in 1440p mit Vorsicht                   |
| 12 GB oder mehr | Ultra in den meisten Spielen, Hoch mit viel Raytracing |

Größere Texturen belegen auch mehr Platz auf der Festplatte und laden länger.

## Wann du es nutzt

- **Nimm die höchste Stufe, die in deinen Speicher passt.** Es ist die beste Verbesserung, die du für fast keine FPS bekommst.
- **Sieh dir die Speicheranzeige im Menü des Spiels an**, falls es eine hat, und lass etwa 1 GB für Windows und andere Programme frei.
- **Ruckelt das Spiel, wenn du dich umdrehst oder ein neues Gebiet betrittst**, oder bleiben Texturen lange unscharf, geh eine Stufe herunter. In vielen Spielen wirkt die Änderung erst nach einem Neustart richtig.
- **Sind die FPS niedrig, aber gleichmäßig**, hilft es wahrscheinlich nicht, die Texturen zu senken. Versuch zuerst Schatten, Raytracing oder Renderskalierung.
- **Vergiss die anderen Speicherfresser nicht.** Raytracing, Frame-Generierung und eine höhere Auflösung brauchen auch VRAM, deshalb passen Ultra-Texturen vielleicht nicht mehr, wenn du sie einschaltest.
- **Kombiniere sie mit 16x Texturfilterung.** Ohne sie sehen auch die besten Texturen auf Böden und Straßen unscharf aus.
