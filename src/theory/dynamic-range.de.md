## Was es ist

Der **Dynamikumfang** ist der Unterschied zwischen den leisesten und den lautesten Geräuschen einer Mischung. Lautstärke wird in **Dezibel** (dB) gemessen, einer Skala, auf der je 10 dB mehr etwa doppelt so laut klingen. In einem Film oder Spiel, das fürs Kino gemischt ist, kann eine Explosion 30 dB oder mehr über einem Flüstern liegen, also ungefähr achtmal so laut klingen. Erst dieser Kontrast macht Explosionen gewaltig.

Das klappt nur im richtigen Raum. Mit guten Lautsprechern in einem stillen Zimmer hört man beide Enden deutlich. Auf Fernsehlautsprechern, am Laptop oder spät nachts, wenn du leise bleiben musst, entsteht das klassische Problem: Du drehst lauter, um die Dialoge zu verstehen, und die nächste Explosion ist viel zu laut. Dann drehst du leiser und verpasst den nächsten Satz.

Die Einstellung **Dynamikumfang** bestimmt, wie viel von diesem Kontrast das Spiel behält. Oft ist sie eine Liste von Vorlagen wie **Groß / Mittel / Klein**, **Heimkino / Fernseher / Kopfhörer** oder ein Schalter **Nachtmodus**. Fernseher, AV-Receiver und Windows (**Loudness Equalization**) haben eigene, ähnliche Einstellungen.

## Wie es funktioniert

Ein Spiel hat nicht mehrere Mischungen auf Lager. Es spielt alle Geräusche in eine Mischung und schickt sie am Ende durch einen **Kompressor**, der die Lautstärke automatisch senkt, wenn der Ton laut wird.

1. **Schwelle** (Threshold). Unter diesem Pegel tut der Kompressor nichts. Leise Geräusche gehen unverändert durch.
2. **Verhältnis** (Ratio). Über der Schwelle steigt der Ton nur noch um einen Teil des Betrags. Bei 4:1 kommt ein Geräusch, das 8 dB über der Schwelle liegt, nur 2 dB darüber heraus. Ein Kompressor mit sehr hohem Verhältnis, etwa 20:1, heißt **Limiter**: Fast nichts kommt über die Schwelle.
3. **Attack und Release.** Wie schnell der Kompressor reagiert, wenn ein lautes Geräusch beginnt (ein paar Millisekunden), und wie schnell er loslässt, wenn es endet (ein paar Hundert Millisekunden). Lässt er zu langsam los, bleibt alles gleich nach einer Explosion zu leise. Lässt er zu schnell los, „pumpt“ die Lautstärke hörbar.
4. **Aufholverstärkung** (Makeup Gain). Weil die lautesten Stellen jetzt leiser sind, wird die ganze Mischung wieder angehoben. Das macht das Flüstern lauter. Die lauten Stellen bleiben ungefähr, wo sie waren, und die leisen rücken näher heran.

In der Demo zeigt der Graph den Pegel vor dem Kompressor in Grau und das, was du hörst, in Farbe. Bei **Groß** sind beide Linien gleich, und der Abstand zwischen Explosionen und Flüstern beträgt etwa 30 dB. **Mittel** hebt das Flüstern an und verkleinert den Abstand auf etwa 15 dB, und **Nacht** komprimiert so stark, dass nur etwa 8 dB bleiben. Achte darauf, wie „Kompressor senkt um“ bei jeder Explosion hochspringt.

Kompression hat ihren Preis. Der Ton wird flacher: Explosionen verlieren ihre Wucht, und im Spiel ist schwerer einzuschätzen, wie weit etwas entfernt ist, weil ein fernes und ein nahes Geräusch am Ende fast gleich laut sind. Auch leise Geräusche wie Wind oder das Brummen im Hintergrund werden lauter.

## Leistungskosten

Keine nennenswerten. Ein Kompressor macht ein paar Berechnungen für jedes Audio-Sample, und das Spiel braucht nur einen für die ganze Mischung. Selbst ein schwacher Prozessor schafft das ohne messbare Wirkung auf die Bildrate. Bei dieser Einstellung geht es nur darum, wie das Spiel klingen soll.

## Wann du es nutzt

- **Groß** mit guten Lautsprechern oder Kopfhörern, in einem stillen Raum, bei normaler Lautstärke. So haben die Sounddesigner die Mischung gedacht.
- **Mittel** (oft „Fernseher“) auf Fernseh- oder Laptoplautsprechern oder in einem Raum mit etwas Hintergrundlärm.
- **Nacht**, wenn du spät spielst, leise bleiben musst oder an einem lauten Ort wie im Zug bist. Auch eine gute Wahl, wenn du Dialoge schwer verstehst.
- **Achte auf deine Ohren.** Drehst du bei Groß lauter, nur um die Dialoge zu hören, können die lauten Stellen Pegel erreichen, die deinem Gehör auf Dauer schaden, besonders mit Kopfhörern. Nimm stattdessen einen kleineren Umfang.
- **In kompetitiven Spielen** nehmen manche einen kleineren Umfang, damit leise Schritte lauter sind, andere bevorzugen Groß, weil sich Entfernungen leichter einschätzen lassen. Probier beides.
