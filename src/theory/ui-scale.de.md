## Was es ist

Diese Einstellung ändert die Größe von allem, was das Spiel über das Bild zeichnet: Menüs, Text, Karte, Symbole und Gesundheitsbalken. In Spielen heißt sie **UI-Skalierung**, **HUD-Skalierung** oder **Textgröße**. Manche Spiele haben einen Regler für alles, bessere trennen den Text vom Rest der Oberfläche.

Sie gehört zu den am häufigsten gewünschten Optionen der Barrierefreiheit. Sie hilft Menschen, die schlecht sehen, aber auch allen, die am Fernseher oder auf einem kleinen Bildschirm spielen.

## Wie es funktioniert

### Warum derselbe Text manchmal zu klein ist

Entwickler machen ein Spiel, während sie nah vor einem großen Monitor sitzen. Landet dasselbe Bild auf einem Fernseher am anderen Ende des Zimmers, nimmt der Text denselben Teil des Bildschirms ein, aber der ganze Bildschirm wirkt von deinem Platz aus kleiner.

Es zählt also nicht, wie viele Pixel ein Buchstabe hat, sondern **wie groß er dem Auge erscheint**. Gemessen wird das als Winkel, in **Bogenminuten** (1/60 Grad). Wer normal sieht, erkennt einen Buchstaben von 5 Bogenminuten gerade noch, und für bequemes Lesen sollte er etwa 20 haben. In der Demo siehst du diese Zahl für den kleinsten Text im Spiel.

Größe, Abstand und Bildschirm wirken zusammen:

- Aus doppelter Entfernung wirkt der Text halb so groß.
- Ein doppelt so großer Bildschirm macht ihn doppelt so groß.
- Deshalb passt der Text bei 100 % auf einem Monitor, ist aber auf einem Fernseher in drei Metern und auf einem Handy zu klein.

### Wie die Oberfläche größer wird

Das Spiel multipliziert die Größe jedes Elements mit derselben Zahl und ordnet sie dann neu an. Elemente sind an den Rändern **verankert**: Die Karte bleibt in ihrer Ecke und wächst zur Mitte hin.

Buchstaben werden nicht wie ein Bild gestreckt, weil sie dann unscharf wären. Das Spiel zeichnet sie in der neuen Größe noch einmal, also bleiben sie scharf.

### Was du verlierst

Mehr Platz gibt es auf dem Bildschirm nicht. Eine größere Oberfläche verdeckt mehr vom Spiel, und in ein Menü passen weniger Einträge, du musst also mehr scrollen. Lange Texte können auch aus ihren Kästen ragen, wenn die Entwickler das nicht getestet haben. In übersetzten Spielen ist das ein häufiges Problem, weil ein Satz in einer anderen Sprache viel länger sein kann.

### Oberfläche und Auflösung

Zeichnet ein Spiel seine Oberfläche mit einer festen Zahl von Pixeln, ist sie auf einem 4K-Bildschirm halb so groß wie in 1080p. Neuere Spiele passen sie von selbst an die Auflösung an, aber in manchen älteren ist dieser Regler die einzige Lösung. Senkst du die Renderskalierung, bleibt die Oberfläche meist scharf, weil sie getrennt in voller Auflösung gezeichnet wird.

## Leistungskosten

Keine, die du bemerken könntest. Es werden dieselben Elemente gezeichnet, nur größer.

## Wann du es nutzt

- **Am Fernseher** fang bei 150 % an und erhöhe, bis du zurückgelehnt alles lesen kannst.
- **Auf einer Handheld-Konsole oder einem Handy** wähle ebenfalls eine größere Stufe, weil der Bildschirm klein ist, auch wenn er nah ist.
- **Am Monitor** reichen meist 100 %. Ertappst du dich dabei, dass du dich zum Bildschirm vorbeugst, erhöhe sie.
- **In kompetitiven Spielen** wählen viele eine kleinere Oberfläche, um mehr vom Feld zu sehen, aber Karte und Gesundheit müssen trotzdem auf einen Blick lesbar sein.
- **Hat das Spiel diese Option nicht**, macht eine niedrigere Auflösung die Oberfläche manchmal größer, aber auch das Bild unscharf.
