## Was es ist

Diese Einstellung bestimmt, wie sich das Spiel den Bildschirm mit allem anderen auf deinem Computer teilt. Fast jedes PC-Spiel bietet dieselben drei Möglichkeiten:

- **Fenster.** Das Spiel ist ein gewöhnliches Fenster mit Titelleiste. Du kannst es verschieben, und der Desktop bleibt ringsum sichtbar.
- **Randlos** (auch **randloses Fenster** oder **Fenster im Vollbild**). Immer noch ein Fenster, aber ohne Rahmen und genau so groß wie der Bildschirm. Es sieht aus wie Vollbild.
- **Vollbild** (auch **exklusives Vollbild**). Das Spiel übernimmt den ganzen Monitor, und Windows tritt zur Seite.

Die letzten beiden sehen auf einem Screenshot gleich aus. Den Unterschied bemerkst du erst, wenn du **Alt + Tab** drückst, wenn eine Nachricht ankommt oder wenn du etwas spielst, bei dem jede Millisekunde zählt. Konsolen haben diese Einstellung nicht, weil dort das Spiel immer den ganzen Bildschirm hat.

## Wie es funktioniert

### Wer das Bild an den Monitor schickt

Windows lässt Programme normalerweise nicht direkt auf den Bildschirm zeichnen. Jedes Fenster zeichnet sein eigenes Bild, und ein Teil von Windows, der **Compositor** (Desktop Window Manager, DWM), setzt alle zusammen mit Taskleiste, Schatten und Benachrichtigungen zu einem Bild zusammen und schickt es an den Monitor.

- **Fenster:** Das Spiel geht wie jedes andere Fenster durch den Compositor. Das fertige Bild wartet, bis Windows das nächste Mal alles zusammensetzt, und das kann bis zu etwa einem Bildwechsel zusätzliche Verzögerung bedeuten. Auf einem 60-Hz-Monitor sind das bis zu 16,7 ms, bei 144 Hz bis zu 7 ms.
- **Exklusives Vollbild:** Der Compositor bleibt außen vor. Das Bild des Spiels geht direkt an den Monitor, das ist der kürzeste Weg.
- **Randlos:** Früher ging auch das durch den Compositor. Seit Windows 10 kann Windows die Bilder direkt durchlassen, wenn nichts über dem Spiel liegt (das heißt **Independent Flip**). Sobald etwas das Spiel verdeckt, etwa eine Nachricht oder ein anderes Fenster, geht es wieder den gewöhnlichen Weg.

### Warum Alt + Tab im Vollbild langsam ist

Im exklusiven Modus kann das Spiel auch die **Auflösung** und die Bildwiederholrate des Monitors ändern. Verlässt du das Spiel, muss all das auf die Werte des Desktops zurückgestellt werden, und der Monitor braucht einen Moment, um sich anzupassen. Das ist der schwarze Bildschirm, den du in der Demo siehst. Viele Spiele pausieren dabei, und ältere konnten in diesem Moment sogar abstürzen.

Bei den anderen beiden Modi wird nichts übergeben. Ein anderes Fenster kommt einfach nach vorn, und das Spiel läuft dahinter weiter.

### Was mit der Auflösung passiert

- **Fenster:** Die Auflösung entspricht der Größe des Fensters. Eine niedrigere Auflösung heißt ein kleineres Fenster, kein unschärferes Bild.
- **Vollbild:** Der Monitor oder die Grafikkarte streckt die niedrigere Auflösung über den ganzen Bildschirm.
- **Randlos:** Das Fenster ist immer so groß wie der Bildschirm. Manche Spiele zeichnen in niedrigerer Auflösung und strecken das Bild selbst, andere legen die Auflösung auf die des Desktops fest und bieten stattdessen Renderskalierung oder Upscaling an.

### Heute verschwimmt die Grenze

Spiele mit **DirectX 12** haben den alten exklusiven Modus gar nicht mehr: Ihr „Vollbild“ ist in Wahrheit ein randloses Fenster mit dem direkten Weg. Etwas Ähnliches macht Windows mit vielen älteren Spielen über die **Vollbildoptimierungen**. Deshalb wechselt „Vollbild“ in einem neuen Spiel mit Alt + Tab oft sofort, ohne schwarzen Bildschirm.

Genauso funktioniert der Knopf unten in den Optionen, der diese Demo auf deinem ganzen Bildschirm zeigt. Browser können den Monitor nicht übernehmen, deshalb öffnen sie ein randloses Fenster.

## Leistungskosten

Die Bildrate ist in allen drei Modi fast gleich. Randlos und Fenster brauchen etwas mehr Grafikspeicher und Strom, weil der Desktop weiter gezeichnet wird, aber auf einem gewöhnlichen Computer macht das höchstens etwa ein Prozent aus.

Der echte Unterschied ist die **Eingabeverzögerung**, und die ist im Fenstermodus am größten: bis zu etwa einem Bildwechsel. Windows 11 hat die Option **Optimierungen für Spiele im Fenstermodus**, die auch Spielen im Fenster den direkten Weg gibt, und dann verschwindet der Unterschied weitgehend.

Auf eines solltest du noch achten: Hast du zwei Monitore mit verschiedenen Bildwiederholraten, kann ein Video auf dem zweiten das Spiel manchmal ruckeln lassen, wenn es nicht im Vollbild läuft. In älteren Windows-Versionen war das häufig, heute ist es selten.

## Wann du es nutzt

- **Randlos** ist für die meisten die beste Wahl: Es sieht aus wie Vollbild, Alt + Tab geht sofort, und auf neueren Windows-Versionen ist es etwa gleich schnell.
- **Vollbild** für kompetitive Spiele, für ältere Spiele (DirectX 9 und 11) und wenn du die Auflösung senken und das Bild trotzdem auf dem ganzen Bildschirm haben willst.
- **Fenster**, wenn du gleichzeitig etwas anderes sehen willst, etwa eine Anleitung oder einen Chat, oder wenn ein Spiel im Vollbild nicht richtig startet.
- **Wenn das Spiel im randlosen Modus ruckelt** oder träge reagiert, versuch zuerst Vollbild. Das kostet nichts, und du kannst sofort zurück.
- **Wenn G-Sync oder FreeSync nicht funktioniert**, prüfe, ob es auch für Spiele im Fenster eingeschaltet ist, oder nimm Vollbild.
- **Alt + Enter** wechselt in vielen Spielen zwischen Fenster und Vollbild, auch wenn du nicht ins Menü kommst.
