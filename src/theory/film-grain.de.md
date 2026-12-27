## Was es ist

Alte Filme und Fotos sind nie perfekt glatt. Sieh dir einen grauen Himmel genau an, und du entdeckst feine Pünktchen, die von Bild zu Bild tanzen. Das ist **Filmkorn**: Film ist mit winzigen Kristallen bedeckt, die auf Licht reagieren, und nach dem Entwickeln bilden diese Kristalle das Bild. Je empfindlicher der Film, desto gröber das Korn, deshalb haben Nachtszenen am meisten davon.

Ein Spielbild hat keinen Film, also ist es perfekt sauber. Die Einstellung **Filmkorn** legt bewegtes Rauschen darüber, damit es aussieht wie mit einer Kamera aufgenommen. Am häufigsten nutzen das Horrorspiele, Kriegsspiele und Spiele, die alte Filme nachahmen.

Im Menü ist es entweder An/Aus oder ein Regler für die Stärke. Es kann auch **Film Grain**, **Körnung** oder **Rauschen** heißen.

## Wie es funktioniert

Es ist ein **Nachbearbeitungseffekt**, einer der einfachsten überhaupt:

1. Für jeden Pixel nimmt das Spiel eine Zufallszahl zwischen -1 und 1. Manche Spiele berechnen sie, andere lesen sie aus einer kleinen fertigen Rauschtextur, die sich über den Bildschirm wiederholt.
2. Es multipliziert diese Zahl mit der **Stärke** und addiert sie zur Farbe des Pixels. Manche Pixel werden etwas heller, andere etwas dunkler, und im Durchschnitt bleibt die Helligkeit gleich.
3. Einen Moment später macht es dasselbe mit neuen Zahlen, also bewegt sich das Rauschen.

Das passiert ganz am Ende, nach dem **Tone Mapping**, wenn das Bild schon seine endgültigen Farben hat. Sonst würden andere Effekte wie Bloom oder Schärfen das Rauschen aufgreifen, als gehörte es zur Szene.

Ein paar Details entscheiden, ob es wie Film aussieht oder wie schlechter Fernsehempfang:

- **Helligkeit.** Auf echtem Film sieht man das Korn am stärksten in dunklen und mittleren Tönen, in reinem Weiß verschwindet es fast. Die Demo macht es genauso: Vergleiche Fenster und Tür unter der Lupe.
- **Größe.** Korn von einem Pixel ist sehr fein und auf einem 4K-Bildschirm fast unsichtbar. Größeres Korn sieht man leichter, es wirkt aber gröber und verdeckt mehr Details. Bessere Versionen richten die Korngröße deshalb nach der Größe des Bildschirms, nicht nach Pixeln.
- **Bewegung.** Filme laufen mit 24 Bildern pro Sekunde, ihr Korn wechselt also 24-mal pro Sekunde. Ändert ein Spiel es bei 144 FPS in jedem Bild, mittelt dein Auge mehrere Muster zu einem, und dasselbe Korn wirkt schwächer. Bewegt es sich gar nicht, sieht das Bild aus wie durch ein schmutziges Fenster.
- **Farbe.** Rauschen, das für Rot, Grün und Blau gleich ist, ändert nur die Helligkeit und sieht aus wie Schwarz-Weiß-Film. Eigenes Rauschen für jede Farbe ergibt bunte Pünktchen, wie bei einem Handyfoto im Dunkeln.

### Es kann auch einen Makel verstecken

Bildschirme zeigen meist 256 Stufen jeder Farbe. Bei dunklem Himmel oder Nebel reicht das nicht für einen weichen Übergang, also siehst du breite Streifen, das sogenannte **Banding**. Ein wenig Rauschen bricht die Kanten der Streifen auf, und der Übergang wirkt wieder weich. Dieser Trick heißt **Dithering**. Viele Spiele nutzen immer eine sehr schwache Version davon, auch wenn Filmkorn aus ist.

## Leistungskosten

Praktisch keine. Es sind eine Zufallszahl und eine Addition pro Pixel, ohne zusätzliche Bilder und höchstens mit einer winzigen Rauschtextur. In der Bildrate wirst du keinen Unterschied sehen.

Kosten entstehen aber an anderer Stelle. Wenn du dein Spiel **streamst oder aufnimmst**, ist Korn Schwerarbeit für die Videokompression: Jedes Bild ist voller neuer zufälliger Details, die sich nicht aus dem vorigen vorhersagen lassen. Bei gleicher Bitrate sieht das Video schlechter aus, mit deutlicher sichtbaren Blöcken. Auch Upscaling-Verfahren wie DLSS und FSR mögen kein Rauschen, deshalb sollte Korn erst nach ihnen dazukommen.

## Wann du es nutzt

- **Es ist Geschmackssache.** Es ändert weder die Leistung noch das, was im Spiel passiert. Probier also beides aus und behalte, was dir besser gefällt.
- **Lass es an** in langsamen, dunklen, stimmungsvollen Spielen, wenn du den Filmlook magst. Künstler planen oft damit, und sehr saubere Flächen wirken dadurch weniger künstlich.
- **Schalte es aus**, wenn du ein sauberes, scharfes Bild willst oder das Flimmern deine Augen ermüdet.
- **In kompetitiven Spielen** schalte es aus. Bewegtes Rauschen im Dunkeln ist genau das, was du dort nicht willst, wo ein Gegner stehen könnte.
- **Schalte es aus, wenn du streamst** oder aufnimmst, denn das Video sieht bei gleicher Bitrate besser aus.
- **Siehst du Streifen in einem dunklen Himmel**, kann ein wenig Korn helfen.
