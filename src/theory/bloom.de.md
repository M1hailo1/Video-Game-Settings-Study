## Was es ist

Schaust du in ein sehr helles Licht, etwa eine Straßenlampe bei Nacht oder die Sonne auf einem Autodach, siehst du keinen scharfen Punkt. Es scheint zu leuchten, mit einem weichen Hof, der sich ins Dunkle ausbreitet. Das liegt daran, dass die Linsen in Kameras und in deinen Augen nicht perfekt sind: Sie streuen ein wenig von dem Licht, das auf sie trifft, und bei einer sehr hellen Quelle reicht dieses Wenige, um sichtbar zu werden.

Ein Bildschirm kann ein Licht nicht wirklich blendend machen. Sein hellstes Weiß ist für eine Lampe, ein Blatt Papier und eine weiße Wand dasselbe. **Bloom** ahmt dieses Leuchten nach, um deinen Augen zu sagen: „Das hier ist viel heller als alles andere.“ Dadurch sehen Neonschilder, Zauber, Explosionen und Sonnenuntergänge aus, als würden sie strahlen.

Die Einstellung heißt meist **Bloom**, entweder nur An/Aus oder mit Stufen wie Niedrig und Hoch. Manche Spiele haben auch einen Regler für die **Bloom-Intensität** oder verstecken den Effekt in einer allgemeinen Einstellung **Nachbearbeitung** (Post-Processing).

## Wie es funktioniert

Bloom ist ein **Nachbearbeitungseffekt**: Er läuft auf dem fertigen Bild, nachdem die 3D-Szene schon gezeichnet ist. Das macht ihn einfach und für jedes Objekt gleich.

Um zu wissen, was „zu hell“ ist, zeichnet das Spiel die Szene zuerst in **HDR** (High Dynamic Range). Das Bild liegt in einer besonders genauen Textur, die auch Werte über 1 speichern kann, also über dem hellsten Weiß eines Bildschirms. Eine beleuchtete Wand kommt vielleicht auf 0,5, eine Glühbirne auf 8 und die Sonne auf 50. Erst ganz am Ende wird das Bild in das hineingedrückt, was der Bildschirm zeigen kann (**Tone Mapping**), Bloom nutzt aber die echten Werte davor.

1. **Helle Stellen auswählen.** Jeder Pixel, dessen Helligkeit unter der **Schwelle** liegt, wird schwarz. Übrig bleiben nur die Lichtquellen und die hellsten Spiegelungen. Die Ansicht „Nur Leuchten“ in der Demo zeigt, was nach den nächsten Schritten daraus wird.
2. **Weichzeichnen.** Die hellen Teile werden weichgezeichnet. Eine echte Linse streut Licht sehr weit, einmal reicht also nicht. Das Bild wird mehrmals verkleinert, jede Kopie halb so groß wie die vorige, und jede wird weichgezeichnet. Bei einer kleinen Kopie ist das billig und deckt eine große Fläche ab, sobald sie wieder gestreckt wird.
3. **Zusammensetzen.** Die weichgezeichneten Kopien werden addiert. Der **Radius** bestimmt, wie viel Gewicht die großen, sehr unscharfen gegenüber den kleinen, engen bekommen, also wie weit sich das Leuchten ausbreitet.
4. **Zurücklegen.** Das Leuchten wird, multipliziert mit der **Intensität**, zum ursprünglichen Bild addiert.

Am wichtigsten ist die **Schwelle**. Ab 1 leuchten nur Dinge, die wirklich heller als Weiß sind. Unter 1 beginnen auch normal beleuchtete Flächen zu leuchten, und das ganze Bild wirkt diesig und verträumt, was manche Spiele mit Absicht nutzen (und andere aus Versehen). Die Option 0,3 der Demo zeigt das.

## Leistungskosten

Bloom ist verglichen mit den meisten Grafikeinstellungen billig. Das Auswählen und Weichzeichnen sind einfache Durchgänge über den Bildschirm, und weil mit Kopien in halber Auflösung und kleiner gearbeitet wird, haben die meisten nur sehr wenige Pixel. In der Demo sind alle Schritte zusammen 13 zusätzliche Durchgänge pro Bild, aber nur der erste ist überhaupt halb so groß wie der Bildschirm.

Auch der Grafikspeicher ist klein: ein paar Megabyte für die weichgezeichneten Kopien (die Demo zeigt die genaue Zahl für dein Fenster). Das nötige HDR-Bild nutzen moderne Spiele für ihre Beleuchtung sowieso, Bloom auszuschalten spart diesen Speicher also nicht.

Teurer wird Bloom nur bei sehr hohen Auflösungen oder in aufwendigeren Versionen. Manche Spiele simulieren ein echtes Objektiv viel genauer (mit großem **Convolution Bloom**, das die tatsächliche Form einer Kamerablende nutzt), und das kann deutlich mehr kosten. In einem typischen Spiel beträgt der Unterschied zwischen An und Aus aber höchstens ein paar Prozent der Bildrate.

## Wann du es nutzt

- **Lass es an**, auf der Stufe, mit der das Spiel gestaltet wurde. Künstler beleuchten ihre Szenen mit Bloom im Hinterkopf, und ohne ihn können helle Lichter flach und matt wirken.
- **Schalte es aus oder senke es**, wenn dich das Leuchten stört oder das Bild verwaschen und unscharf wirkt. Das ist vor allem Geschmack, keine Frage der Leistung.
- **In kompetitiven Spielen** schalten viele es aus, weil starkes Leuchten von Mündungsfeuer, Explosionen oder der Sonne Gegner davor verbergen kann.
- **Schalte es nicht aus, um FPS zu gewinnen**: Der Gewinn ist klein. Senke zuerst Schatten, Auflösung oder Effekte wie volumetrischen Nebel.
