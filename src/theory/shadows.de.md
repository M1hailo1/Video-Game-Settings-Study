## Was es ist

Schatten sagen deinen Augen, wo Dinge sind. Ohne sie scheint eine Figur über dem Boden zu schweben, und man kann schwer einschätzen, wie weit eine Kiste oder ein Vorsprung entfernt ist. Sie prägen auch die Stimmung: Eine tiefe Abendsonne mit langen Schatten wirkt ganz anders als der Mittag.

Echtes Licht erreicht die Stellen hinter einem Objekt einfach nicht. Ein Spiel kann nicht jeden Lichtstrahl in Echtzeit verfolgen, deshalb findet es mit einem Trick heraus, welche Punkte die Sonne „sieht“. Die **Schattenqualität** bestimmt, wie fein dieser Trick arbeitet. Niedrige Einstellungen ergeben klobige, gezackte Kanten, die kriechen, wenn sich Sonne oder Kamera bewegen. Hohe ergeben saubere Kanten, scharf oder weich verlaufend.

Die Einstellung heißt meist **Schattenqualität**, mit Optionen von Niedrig bis Ultra. Manche Spiele teilen sie auf, etwa in **Schattenauflösung**, **Weiche Schatten** und **Schattendistanz**.

## Wie es funktioniert

Fast jedes Spiel nutzt **Shadow Mapping**, bei dem die Szene zweimal gezeichnet wird.

1. **Vom Licht aus.** Das Spiel stellt eine Kamera dorthin, wo die Sonne ist, und zeichnet die Szene von dort. Es speichert keine Farben, sondern nur, wie weit in jedem Pixel die nächste Fläche entfernt ist. Dieses Bild aus Entfernungen ist die **Schattenkarte** (Shadow Map), eine Textur von zum Beispiel 2048×2048 Pixeln. Ihre Pixel heißen **Texel**, wie bei jeder Textur.
2. **Von deiner Kamera aus.** Beim Zeichnen des normalen Bildes berechnet das Spiel, wo jeder Punkt auf der Schattenkarte landen würde. Steht dort eine nähere Fläche, ist etwas zwischen dem Punkt und der Sonne, also liegt der Punkt im Schatten.

Die **Kartengröße** ist die wichtigste Zahl. Die Schattenkarte ist über die ganze Fläche gespannt, die Schatten braucht, also bedeckt jedes Texel ein Stück Boden. In der Demo ergibt eine 512er-Karte über 50 m Texel von etwa 10 cm Breite, und feinere Details kann ein Schatten nicht haben. Die Kanten werden zu Treppen, und dünne Objekte wie die Latten der Pergola zerfallen oder verschwinden. Jede Stufe nach oben (512, 1024, 2048, 4096) halbiert die Texelgröße, und die Anzeige sagt, wie viele Zentimeter ein Texel bedeckt.

Die **Schattendistanz** arbeitet gegen die Kartengröße. Gleich viele Texel auf einer größeren Fläche bedeuten größere Texel und unschärfere Schatten. Jenseits dieser Distanz haben Objekte gar keinen Schatten, deshalb „ploppen“ Schatten manchmal auf, wenn du auf sie zugehst. Spiele lösen das mit **kaskadierten Schattenkarten** (Cascaded Shadow Maps): mehreren Karten, einer scharfen für den Bereich direkt um die Kamera und größeren, gröberen weiter weg. Niedrigere Stufen nutzen meist weniger Kaskaden und eine kürzere Distanz.

Die **Filterung** bestimmt, wie die Kante des Schattens aussieht:

- **Hart**: eine Abfrage pro Pixel, ein Punkt ist also entweder ganz beleuchtet oder ganz im Schatten. Man sieht die eckige Kante jedes Texels.
- **PCF (Percentage-Closer Filtering)**: mehrere Abfragen rund um den Punkt, gemittelt. Ein Punkt halb im Schatten bekommt halb so viel Licht, das glättet die Treppen zu einem kurzen Verlauf.
- **Weich**: dieselbe Idee, aber mit Abfragen über eine größere Fläche. Die Unschärfe verbirgt eine niedrige Auflösung gut und ähnelt eher einer echten Sonne, deren Schatten weicher werden, je weiter sie vom Objekt entfernt sind. Manche Spiele gehen mit **PCSS** oder **Contact-Hardening Shadows** weiter: scharf, wo ein Objekt den Boden berührt, und weich weiter weg, wie im echten Leben.

Schattenkarten haben noch einen typischen Fehler, die **Schattenakne**: Eine Fläche wirft in Streifen fälschlich Schatten auf sich selbst, weil ihre eigene Tiefe in der grob aufgelösten Karte leicht danebenliegt. Spiele verschieben den Vergleich ein winziges Stück von der Fläche weg (_Bias_), um das zu verstecken. Zu viel davon löst die Schatten von den Objekten, sodass sie zu schweben scheinen (_Peter-Panning_).

## Leistungskosten

Schatten gehören aus zwei Gründen zu den teuersten Einstellungen.

**Jedes Licht, das Schatten wirft, zeichnet die Szene noch einmal.** Eine Sonne mit 4 Kaskaden heißt, die ganze Geometrie in jedem Bild 4-mal zusätzlich zu zeichnen. Eine Lampe, die in alle Richtungen leuchtet, braucht 6 (eine für jede Seite eines Würfels). Das kostet Zeit auf der Grafikkarte, aber auch auf dem Prozessor, weil jedes Objekt erneut an die Grafikkarte geschickt werden muss. Deshalb hilft eine kürzere Schattendistanz auch dann, wenn der Prozessor der Engpass ist, etwa in großen offenen Welten voller Objekte.

**Die Schattenkarte braucht Grafikspeicher.** In der Demo belegt jedes Texel 4 Byte:

| Stufe   | Kartengröße | Speicher | Ein Texel bei 25 m Distanz | Filterung |
| ------- | ----------- | -------- | -------------------------- | --------- |
| Niedrig | 512×512     | 1 MB     | 9,8 cm                     | hart      |
| Mittel  | 1024×1024   | 4 MB     | 4,9 cm                     | PCF       |
| Hoch    | 2048×2048   | 16 MB    | 2,4 cm                     | PCF       |
| Ultra   | 4096×4096   | 64 MB    | 1,2 cm                     | weich     |

Jeder Schritt verdoppelt die Schärfe, kostet aber 4-mal so viel Speicher, und ein Spiel hat so eine Karte für jede Kaskade und für viele Lichter. Weiche Filterung kommt mit weiteren Abfragen pro Pixel dazu. Echte Spiele verteilen diese Zahlen anders, aber das Muster ist gleich: Von Ultra auf Hoch zu gehen bringt oft spürbar mehr FPS, während der Unterschied kaum zu sehen ist.

## Wann du es nutzt

- **Hoch ist meist der beste Kompromiss.** Ultra bringt vor allem Schärfe, die du nur siehst, wenn du stehen bleibst und danach suchst.
- **Senke Schatten früh**, wenn du mehr FPS brauchst, noch vor Auflösung oder Texturqualität. Mittel sieht in den meisten Spielen noch gut aus, besonders mit weicher Filterung.
- **Senke die Schattendistanz** (falls das Spiel sie hat), wenn in Spielen mit offener Welt der Prozessor der Engpass ist.
- **Schalte Schatten in kompetitiven Spielen nicht nur wegen der FPS aus.** Ein Schatten hinter einer Ecke kann einen Gegner verraten, bevor du ihn siehst. Manche Spiele entfernen auf Niedrig die Schatten von Gras und kleinen Objekten, was helfen kann, im Gras liegende Spieler zu entdecken. Es lohnt sich also, beides zu testen.
- **Weich oder scharf** ist zum Teil Geschmack. Weiche Schatten wirken natürlicher und verbergen eine niedrige Auflösung, scharfe zeigen mehr Details.
