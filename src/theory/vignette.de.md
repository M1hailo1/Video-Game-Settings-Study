## Was es ist

Eine **Vignette** ist ein Bild, das zu den Ecken hin dunkler wird. Alte Fotos haben sie, weil am Bildrand weniger Licht ankommt als in der Mitte: Das Licht fällt schräg ein, und Teile des Objektivs stehen ihm im Weg. Wie die Farbsäume ist sie ein Makel, den gute moderne Objektive größtenteils beseitigen.

Überlebt hat sie, weil sie nützlich ist. Dein Auge geht zum hellsten Teil eines Bildes, dunklere Ecken lenken deine Aufmerksamkeit also unauffällig in die Mitte. Fotografen und Filmemacher fügen sie absichtlich hinzu, und Spiele haben sie von ihnen übernommen. Sie ist auch ein praktisches Signal: Viele Spiele verdunkeln die Ränder, wenn du im Schatten hockst, oder färben sie rot, wenn du fast tot bist.

Im Menü heißt sie **Vignette** oder **Vignettierung**, meist nur mit An und Aus, manchmal als Regler. In manchen Spielen steckt sie in der **Nachbearbeitung** oder den **Linseneffekten**, oder es gibt gar keine Einstellung dafür.

## Wie es funktioniert

Es ist ein **Nachbearbeitungseffekt**, und wahrscheinlich der einfachste in dieser ganzen Liste:

1. Für jeden Pixel berechnet das Spiel den Abstand zur Bildschirmmitte, sodass er in der Mitte 0 und in den Ecken 1 ist.
2. Aus dem Abstand macht es eine Stärke der Abdunklung. Bis zu einem gewissen Abstand ist sie null, und von dort steigt sie weich bis zur vollen **Stärke** in der Ecke.
3. Es multipliziert die Farbe des Pixels mit dem, was übrig bleibt. Bei 75 % Stärke bleibt in der Ecke nur ein Viertel des Lichts.

Nichts wird weichgezeichnet oder verschoben: Jeder Pixel bleibt an seinem Platz und wird nur dunkler. Das ist der Unterschied zur chromatischen Aberration, die auch zu den Ecken hin wächst, dich aber Schärfe kostet.

Was du in der Demo ändern kannst:

- **Rand.** Eine weiche Vignette beginnt nahe der Mitte, und du bemerkst sie kaum, du spürst sie nur. Eine harte beginnt nahe am Rand und sieht aus, als würdest du durch ein Rohr oder Fernglas schauen.
- **Form.** Das Oval folgt der Form des Bildschirms und verdunkelt alle vier Seiten gleich. Der Kreis entspricht einem echten Objektiv: Auf einem breiten Bildschirm sind linke und rechte Seite viel weiter von der Mitte entfernt als oben und unten, also werden sie dunkler. Auf einem Ultrawide-Monitor ist der Unterschied noch größer.
- **Farbe.** Schwarz nimmt Licht weg. Mit Rot gehen die Pixel nicht in Richtung Schwarz, sondern in Richtung Rot, und das ist die bekannte Warnung bei wenig Gesundheit.

Gute Umsetzungen tun das **vor dem Tone Mapping**, mit den echten Lichtmengen. Dann bleibt eine sehr helle Lampe am Rand hell, genau wie in einer Kamera. Geschieht es am Ende, mit den fertigen Farben, wird aus der Lampe ein matter grauer Fleck.

## Leistungskosten

Keine, die du messen könntest. Es sind ein paar Berechnungen pro Pixel, ohne zusätzliche Bilder und ohne zusätzliche Zugriffe. Engines erledigen das fast immer im selben Durchgang wie Tone Mapping und Farbkorrektur.

Der Preis ist die **Sichtbarkeit**. In den Ecken ist weniger Licht, und in einem dunklen Spiel kann alles verschwinden, was dort steht. In der Demo sieht man das gut: Das Plakat links und der geschlossene Rollladen rechts sind mit einer starken Vignette viel schwerer zu erkennen. Dunkle Verläufe können auch Streifen zeigen (**Banding**), weil ein Bildschirm nur wenige Stufen für sehr dunkle Farben hat.

## Wann du es nutzt

- **In langsamen Spielen mit viel Geschichte** lass sie an, wenn sie dir gefällt. Eine dezente Vignette gibt dem Bild Tiefe, und bald bemerkst du sie nicht mehr.
- **In kompetitiven Spielen** schalte sie aus. Gegner kommen von den Seiten, und dort willst du so viel Licht wie möglich.
- **Ist das Spiel zu dunkel**, schalte die Vignette aus, bevor du die Helligkeit erhöhst. Mehr Helligkeit macht das ganze Bild blass, und vielleicht liegt das Problem nur in den Ecken.
- **Auf einem Ultrawide-Monitor** prüfe die Seiten des Bildschirms. Sind sie zu dunkel, nutzt das Spiel einen Kreis, der nicht zu einem so breiten Bild passt.
- **Erwarte nicht mehr FPS** vom Ausschalten.
- **Die roten Ränder bei wenig Gesundheit** sind oft etwas Eigenes, das diese Einstellung nicht ausschaltet, weil sie dir etwas Wichtiges sagen.
