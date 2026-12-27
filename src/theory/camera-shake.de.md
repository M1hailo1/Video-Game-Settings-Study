## Was es ist

Diese Einstellung ändert, wie stark sich die Kamera von selbst bewegt, ohne deine Maus. Dahinter stecken zwei verschiedene Effekte:

- **Kamerawackeln** (Camera Shake): ein kurzer Ruck nach einer Explosion, einem Treffer oder einem Schuss.
- **Kopfwippen** (Head Bob): ständiges Schwanken im Rhythmus deiner Schritte, vor allem in Ego-Spielen.

Beide sorgen für Wucht. Eine Explosion, die das Bild nicht bewegt, wirkt schwach, und Gehen ohne Wippen fühlt sich an wie Gleiten.

## Wie es funktioniert

### Ein Stoß, der abklingt

Das Spiel merkt sich eine Zahl: die Stärke des Stoßes. Eine Explosion erhöht sie, und dann kehrt sie langsam zu null zurück. Eine nähere Explosion fügt mehr hinzu als eine ferne.

Die Demo quadriert diese Zahl, bevor sie die Kamera bewegt. Kleine Treffer bleiben klein, und ein großer Ruck endet weich. Auf dem Graphen zeigt die gestrichelte Linie die Grenze und die durchgezogene, wo die Kamera wirklich ist.

### Verschieben oder drehen

Die Kamera kann sich **verschieben** oder **drehen**, und der Unterschied ist groß:

- Eine Verschiebung um 9 cm versetzt ein 20 Meter entferntes Ziel um dieselben 9 cm. Das siehst du kaum.
- Eine Drehung um nur 2,6 Grad versetzt dasselbe Ziel um etwa 90 cm.

Deshalb wirkt Drehung viel stärker und schadet deinem Zielen viel mehr. Schalte „Fadenkreuz“ ein, wähle erst die eine und dann die andere Art und vergleiche die Zeile „Abweichung auf 20 m“.

### Warum manches Wackeln billig aussieht

Am einfachsten ist es, die Kamera jedes Mal an eine zufällige Stelle springen zu lassen. Das Bild flackert dann, und deine Augen können ihm nicht folgen.

Besser ist **glattes Rauschen** (zum Beispiel Perlin-Rauschen). Es ist genauso unvorhersehbar, aber benachbarte Werte sind ähnlich, also gleitet die Kamera, statt zu springen.

### Wippen im Takt

Zwei Schritte ergeben einen Zyklus. Dabei geht der Kopf zweimal nach unten und oben, aber nur einmal nach links und rechts. Das Spiel nutzt also zwei Wellen, eine doppelt so schnell wie die andere.

Der Rhythmus hängt von der zurückgelegten Strecke ab, nicht von der Zeit. Deshalb wird das Wippen von selbst schneller, wenn du rennst, und beruhigt sich, wenn du stehen bleibst.

### Warum manchen davon schlecht wird

Deine Augen sehen, dass dein Kopf schwankt, während dein Innenohr meldet, dass du still sitzt. Das Gehirn bekommt zwei gegensätzliche Nachrichten, und manchen wird davon übel. Am meisten stört, was andauert, und genau das tut Kopfwippen.

Beim echten Gehen bemerkst du das Wippen kaum, weil deine Augen die Bewegung deines Kopfes ausgleichen. Vögel tun das mit dem ganzen Kopf: Sieh dir den Kanarienvogel im Käfig an. Käfig und Körper schwingen, aber der Kopf bleibt an seinem Platz.

Ein **Punkt in der Bildschirmmitte** hilft manchen, weil er den Augen etwas gibt, das still steht.

## Wie Spiele es nennen

- **Kamerawackeln**, **Kameraerschütterung** oder **Bildschirmwackeln** ist der Ruck.
- **Kopfwippen**, **Kopfbewegung** oder **Kameraschwanken** ist das Wippen.
- **Kamerabewegung** oder **Bewegung reduzieren** ändert manchmal beides auf einmal.
- **Waffenwippen** ist das Schwanken der Waffe in deinen Händen. Es bleibt oft, auch wenn das Wippen der Kamera aus ist, wie der Käfig in der Demo.
- **Dauerhafter Punkt** oder **Punkt in der Mitte** ist der Punkt im Zentrum, meist unter den Optionen zur Barrierefreiheit.

## Leistungskosten

Keine. Die Kamera wird ohnehin in jedem Bild platziert, hier kommen nur ein paar Berechnungen dazu. Ändere es für dein Wohlbefinden, nicht für die FPS.

## Wann du es nutzt

- **Wird dir beim Spielen schlecht**, schalte zuerst das Wippen aus, dann das Wackeln. Auch ein weiteres Sichtfeld hilft, ebenso das Ausschalten der Bewegungsunschärfe.
- **In kompetitiven Spielen** schalte alles aus, was geht. Einem Ziel folgst du leichter, wenn das Bild ruhig ist.
- **In Spielen mit Geschichte und Horror** behalte wenigstens ein wenig, denn die Wucht gehört zum Spiel.
- **Hat das Spiel nur einen Regler**, sind 30 bis 40 Prozent ein guter Anfang: Du spürst die Treffer, und das Bild bleibt lesbar.
