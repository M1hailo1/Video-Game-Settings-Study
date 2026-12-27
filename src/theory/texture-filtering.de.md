## Was es ist

Fast jede Oberfläche in einem Spiel ist eine flache 3D-Form, auf die ein Bild gelegt ist, die **Textur**. Eine Textur ist ein Raster aus winzigen farbigen Quadraten, so wie ein Bildschirm ein Raster aus Pixeln ist. Um sie zu unterscheiden, heißen die Quadrate einer Textur **Texel**.

Texel und Bildschirmpixel liegen fast nie genau übereinander. Aus der Nähe kann ein Texel Dutzende Pixel bedecken. Aus der Ferne kann ein Pixel Hunderte Texel bedecken. Die **Texturfilterung** entscheidet, welche Farbe ein Pixel in beiden Fällen bekommt. Am schwersten ist eine Fläche, die du aus **flachem Winkel** siehst, etwa eine Straße, ein Boden oder eine Wand, die von dir wegläuft. Dort ist die Textur in einer Richtung viel stärker gestaucht als in der anderen.

Schlechte Filterung erkennst du an klobigen Texturen aus der Nähe, flimmerndem Rauschen in der Ferne oder einer Straße, die ein paar Meter vor dir zu einem unscharfen Brei wird. Die Einstellung heißt meist **Texturfilterung** oder **Anisotrope Filterung (AF)**, mit Optionen wie Bilinear, Trilinear, 2x, 4x, 8x und 16x.

## Wie es funktioniert

**Punktfilterung** (Nearest) ist das einfachste Verfahren: Jeder Pixel nimmt die Farbe des einen Texels, das seiner Mitte am nächsten liegt. Aus der Nähe ergibt das große Blöcke mit harten Kanten. In der Ferne, wo ein Pixel viele Texel bedeckt, wählt es fast zufällig eines davon. Bewegst du dich, gewinnt in jedem Bild ein anderes, sodass feine Muster flimmern und kriechen. Das ist Textur-Aliasing, dasselbe Problem, das die Kantenglättung bei Kanten löst.

**Mipmaps** lösen das Problem der Ferne. Bevor das Spiel startet, bekommt jede Textur eine Kette kleinerer Kopien, jede halb so breit und hoch wie die vorige (1024, 512, 256 und so weiter bis 1×1 Texel). Jede Kopie ist ein Durchschnitt der größeren. Für jeden Pixel wählt die Grafikkarte die Kopie, deren Texel etwa so groß sind wie der Pixel, sodass ein Sample schon den Durchschnitt von allem enthält, was der Pixel bedeckt. Die ganze Kette braucht nur ein Drittel mehr Speicher als die Textur allein.

**Bilineare Filterung** mischt die 4 Texel, die der Mitte des Pixels am nächsten liegen, gewichtet nach Entfernung, sodass Texturen aus der Nähe weich statt klobig aussehen. Sie liest aber immer nur aus **einer** Mipmap. Wo die Grafikkarte zur nächsten, kleineren Kopie wechselt, sieht man auf dem Boden eine Linie, hinter der die Textur plötzlich unschärfer wird. Schalte in der Demo „Mipmap-Farben“ ein, um diese Bänder zu sehen.

**Trilineare Filterung** mischt bilinear in den zwei nächsten Mipmaps und dann die beiden Ergebnisse miteinander. Aus den harten Linien wird ein weicher Übergang. Das kostet 8 Texelzugriffe statt 4, auf modernen Grafikkarten fast umsonst.

Beide haben dieselbe Schwäche. Eine Mipmap verkleinert die Textur in beide Richtungen gleich, eine Straße in flachem Winkel ist aber vor allem der Länge nach gestaucht. Aus der Ferne bedeckt ein Pixel vielleicht 1 Texel in der Breite und 16 Texel entlang der Straße. Um Flimmern zu vermeiden, muss die Grafikkarte die Mipmap nach der **längeren** Seite wählen, also wird die Textur auch quer zur Straße unscharf, wo es nicht nötig wäre. Darum wird die ferne Straße zu Brei.

**Anisotrope Filterung** (AF) behebt das. „Anisotrop“ heißt „nicht in jeder Richtung gleich“. Statt eines unscharfen Samples nimmt die Grafikkarte mehrere schärfere, verteilt entlang der Richtung, in der sich die Fläche von dir weg erstreckt. **2x, 4x, 8x und 16x** sind die Höchstzahl der Samples pro Pixel, also wie stark eine Fläche gestaucht sein darf und trotzdem scharf aussieht. Die Grafikkarte nimmt nur so viele, wie jeder Pixel braucht: Eine Wand dir gegenüber bekommt nur eines, ein fernes Stück Straße alle 16. In der Farbansicht der Demo bleibt AF viel länger auf der schärfsten (roten) Mipmap-Stufe.

## Leistungskosten

| Filter    | Texelzugriffe pro Pixel | Aussehen                                               |
| --------- | ----------------------- | ------------------------------------------------------ |
| Punkt     | 1                       | klobig aus der Nähe, flimmerndes Rauschen in der Ferne |
| Bilinear  | 4                       | weich, aber mit sichtbaren Bändern beim Mipmap-Wechsel |
| Trilinear | 8                       | weich, keine Bänder, der ferne Boden ist unscharf      |
| AF 2x-16x | bis zu 8 × 16 = 128     | scharf auch in flachem Winkel                          |

Die Zahlen wirken beängstigend, aber die Textureinheiten gehören zu den schnellsten Teilen einer Grafikkarte, und die meisten Pixel brauchen weit weniger als die Höchstzahl. Auf jeder Grafikkarte der letzten zehn oder mehr Jahre beträgt der Unterschied zwischen trilinear und 16x AF meist 1 bis 2 % der Bildrate oder gar nichts. Beobachte in der Demo die Zeit pro Bild, während du die Filter wechselst. Anders als die Textur**qualität** braucht die Filterung auch keinen zusätzlichen Grafikspeicher.

Die wichtigste Ausnahme sind integrierte Grafik und Handheld-PCs, die sich langsamen Speicher mit dem Prozessor teilen. Dort kann AF ein paar FPS kosten. Selbst dann bringt 4x den größten Teil des Nutzens.

## Wann du es nutzt

- **Stell sie auf 16x** und vergiss sie. Es ist die billigste große Verbesserung in fast jedem Spiel, besonders in Rennspielen, offenen Welten und überall, wo es lange Straßen, Böden oder viel Gelände gibt.
- **Auf schwacher Hardware oder Handhelds** nimm **4x oder 8x**, bevor du etwas anderes senkst. Geh nur auf trilinear herunter, wenn wirklich jedes Bild zählt.
- **Benutze nie Punktfilterung**, außer das Spiel ist Pixel-Art, die absichtlich klobig aussehen soll.
- **Sieht die Einstellung eines Spiels schlecht aus** (manche erscheinen noch mit niedriger AF), kannst du 16x im Treiber von NVIDIA, AMD oder Intel erzwingen. Das klappt in den meisten Spielen bis DirectX 11, wird aber von Spielen mit DirectX 12 und Vulkan oft ignoriert.
