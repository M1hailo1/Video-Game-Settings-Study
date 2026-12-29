## Was es ist

Eine Filmkamera macht keine Momentaufnahme. Ihr Verschluss bleibt kurz offen, oft die Hälfte jedes Bildes, und alles, was sich in dieser Zeit bewegt, hinterlässt einen Wischer. Bei 24 Bildern pro Sekunde lassen gerade diese Wischer Filme flüssig aussehen: Dein Auge verbindet die verwischten Bilder zu einer durchgehenden Bewegung.

Ein Spiel zeichnet jedes Bild als perfekten, eingefrorenen Moment. Ohne Hilfe springt ein schnelles Objekt einfach von einer scharfen Position zur nächsten. **Bewegungsunschärfe** bringt den Wischer der Kamera absichtlich zurück: Was sich schnell über den Bildschirm bewegt, wird entlang des Weges gestreckt, den es seit dem letzten Bild zurückgelegt hat.

Die Einstellung heißt meist **Bewegungsunschärfe** oder **Motion Blur**, als An/Aus, mit ein paar Stufen oder als Regler für die Stärke. Manche Spiele teilen sie auf in **Kamera-Bewegungsunschärfe** (wenn du den Blick drehst) und **Objekt-Bewegungsunschärfe** (bei bewegten Figuren, Autos und Rädern).

## Wie es funktioniert

Moderne Spiele verwischen jeden Pixel genau so, wie er sich bewegt hat. Dafür nutzen sie einen **Geschwindigkeitspuffer** (Velocity Buffer, auch **Bewegungsvektoren**):

1. **Geschwindigkeit.** Neben dem normalen Bild zeichnet das Spiel die Szene noch einmal in eine zweite Textur. Statt Farben speichert jeder Pixel, wie weit er sich seit dem letzten Bild auf dem Bildschirm bewegt hat. Dafür merkt sich das Spiel die Position der Kamera und jedes Objekts aus dem vorigen Bild und vergleicht sie mit der aktuellen. Die Ansicht „Bewegungsvektoren“ in der Demo zeigt diese Textur: Die Farbe ist die Richtung, die Helligkeit das Tempo.
2. **Kacheln.** Der Bildschirm wird in kleine Kacheln geteilt (64 × 64 Pixel in der Demo), und für jede sucht das Spiel die schnellste Bewegung. Danach schaut jede Kachel auch auf ihre Nachbarn. Ohne diesen Schritt würde ein fahrendes Auto nur innerhalb seines eigenen Umrisses verwischen, weil sich die Straße dahinter nicht bewegt. So wissen die Straßenpixel neben dem Auto, dass etwas Schnelles vorbeikommt, und ziehen es über sich.
3. **Verwischen.** Jeder Pixel liest das Bild mehrmals entlang dieser Bewegung (die **Samples**) und mittelt, was er findet. Jeder Zugriff wird nach Tiefe und Tempo gewichtet, damit ein ruhiger Hintergrund nicht über ein schnelles Objekt davor schmiert.

Die **Stärke** funktioniert wie der Verschluss einer Kamera: 100 % verwischen den ganzen Weg, den ein Objekt während des Bildes zurückgelegt hat, 50 % nur die Hälfte. Zu wenige Samples für einen langen Wischer erscheinen als einzelne Kopien des Objekts statt als weicher Verlauf, deshalb erhöhen höhere Stufen meist beides.

Weil der Effekt der Bewegung _zwischen zwei Bildern_ folgt, hängt er von der Bildrate ab. Bei 30 FPS bewegt sich ein Objekt pro Bild doppelt so weit wie bei 60, der Wischer ist also doppelt so lang. Bei 144 FPS ist er kaum zu sehen. Probier in der Demo die Option „30 FPS“.

Ältere Spiele hatten oft nur **Kamera-Bewegungsunschärfe**, die die Bewegung jedes Pixels allein aus der Tiefe und der Kamerabewegung berechnet. Das ist billiger, aber bewegte Objekte verwischen nicht (oder falsch), wenn die Kamera ihnen folgt. Deshalb gehörten Rennspiele zu den ersten mit Unschärfe pro Objekt: Das Auto bleibt scharf, während seine Räder und die Welt ringsum verwischen.

## Leistungskosten

Bewegungsunschärfe ist ein recht billiger **Nachbearbeitungseffekt**, aber nicht umsonst. Die Szene muss auch in den Geschwindigkeitspuffer gezeichnet werden (in vielen Engines passiert das ohnehin, weil **TAA** und **Upscaler** wie DLSS und FSR dieselben Bewegungsvektoren brauchen). Dann kommen die kleinen Durchgänge für die Kacheln und das eigentliche Verwischen, bei dem jeder Pixel das Bild 2 × Samples-mal liest. In der Demo heißt Hoch (16 Samples) etwa 35 Texturzugriffe pro Pixel, und die zusätzlichen Texturen brauchen ein paar Megabyte Grafikspeicher.

In einem typischen Spiel kostet der Effekt ein paar Prozent der Bildrate. Pixel, die sich nicht bewegen, überspringen ihn ganz, ein stehendes Bild kostet also fast nichts.

## Wann du es nutzt

- **Schalte sie bei 30 FPS ein.** Auf Konsolen und langsamen PCs wird ruckelige Bewegung damit viel angenehmer. Genau dafür wurde sie gemacht.
- **Bei hohen Bildraten lass sie niedrig oder aus.** Ab 120 FPS ist die Bewegung schon flüssig, und die Unschärfe nimmt nur Details weg.
- **Schalte sie in kompetitiven Spielen aus.** Drehst du dich schnell, verbirgt sie genau das, was du sehen willst.
- **Schalte sie aus, wenn dir davon übel wird.** Starke Kameraunschärfe ist eine häufige Ursache für Übelkeit in Spielen. Trennt das Spiel Kamera und Objekte, ist es ein guter Mittelweg, nur die für Objekte zu behalten.
- **Schalte sie nicht nur wegen der FPS aus.** Der Gewinn ist klein. Schalte sie aus, weil sie dir nicht gefällt, nicht wegen der Leistung.
