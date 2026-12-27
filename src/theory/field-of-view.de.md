## Was es ist

Das **Sichtfeld** (Field of View, FOV) ist der Winkel der Spielwelt, der auf deinen Bildschirm passt. Bei 60° siehst du einen schmalen Ausschnitt geradeaus, wie durch ein Fenster. Bei 110° siehst du auch viel von dem, was neben dir ist.

Der Bildschirm selbst wird nicht größer, ein weiterer Blick hat also seinen Preis: Alles muss schrumpfen, um Platz zu machen. Ein weiter Blick zeigt mehr von der Welt, aber jedes Ding darin ist kleiner.

Die Einstellung gibt es vor allem in Ego-Spielen, meist als Regler zwischen etwa 60 und 120 Grad. Viele Spiele haben einen zweiten Regler für das **Sichtfeld der Waffe** (Viewmodel FOV). Third-Person-Spiele bieten stattdessen oft den **Kameraabstand**, der auch mehr von der Umgebung zeigt, aber indem er die Kamera nach hinten rückt.

## Wie es funktioniert

In jedem Bild projiziert das Spiel die 3D-Welt auf einen flachen Bildschirm. Das Sichtfeld bestimmt, wie breit die Pyramide aus Raum ist, die darauf gequetscht wird. Alles darin wird gezeichnet, alles draußen übersprungen. Die kleine Karte in der Demo zeigt diese Pyramide von oben: Volle Punkte sind Ziele, die du siehst, leere sind in der Nähe, aber außerhalb des Bildes.

Den Winkel zu ändern bewirkt vier Dinge auf einmal:

- **Du siehst mehr von den Seiten.** In einem Flur ist ein Ziel, das den Bildschirm bei 60° schon verlassen hat, bei 110° noch zu sehen.
- **Was vor dir ist, wird kleiner.** Verglichen mit 90° ist ein fernes Ziel bei 60° etwa 1,7-mal so groß und bei 120° etwas mehr als halb so groß. Genau so funktioniert Zoom: Ein Zielfernrohr ist nur ein sehr schmales Sichtfeld.
- **Tempo fühlt sich anders an.** Das Lauftempo in der Demo ändert sich nie, aber bei weitem Winkel rauschen die Wände an den Bildschirmrändern vorbei, und es wirkt viel schneller. Rennspiele nutzen das absichtlich und weiten den Blick etwas, wenn du beschleunigst. Viele Shooter tun dasselbe beim Sprinten.
- **Die Ränder strecken sich.** Ein flacher Bildschirm kann keinen weiten Winkel ohne Verzerrung zeigen. Eine Kugel in der Mitte sieht rund aus, am Rand wird sie zum Ei: bei 60° etwa 1,15-mal so breit wie hoch, bei 90° 1,4-mal und bei 120° 2-mal. Bleib in der Demo stehen und dreh dich, bis eine runde Lampe am Rand ist.

Die Streckung ist kein Fehler. Das Bild würde richtig aussehen, wenn dein Auge so nah am Monitor wäre, dass der Bildschirm denselben Winkel ausfüllt wie das Sichtfeld des Spiels. So nah sitzt niemand, deshalb wirken die Ränder gestreckt.

**Horizontal oder vertikal?** Dieselbe Zahl kann Verschiedenes bedeuten. Manche Spiele messen den Winkel über die Breite des Bildschirms, andere von oben nach unten, und einige ältere nehmen die Breite eines alten 4:3-Bildschirms. Auf einem normalen 16:9-Bildschirm:

| Horizontal (16:9) | Vertikal | Horizontal (4:3) |
| ----------------- | -------- | ---------------- |
| 60°               | 36°      | 47°              |
| 70°               | 43°      | 55°              |
| 90°               | 59°      | 74°              |
| 106°              | 74°      | 90°              |
| 120°              | 89°      | 105°             |

„90“ in einem Spiel kann also aussehen wie „106“ in einem anderen. Willst du überall denselben Blick, finde zuerst heraus, welchen Winkel das Spiel misst. Auf einem **Ultrawide**-Monitor behalten die meisten Spiele den vertikalen Winkel und fügen an den Seiten mehr Bild hinzu.

**Sichtfeld der Waffe.** Wird die Waffe mit demselben weiten Winkel gezeichnet wie die Welt, wird sie klein und seltsam gestreckt. Deshalb zeichnen viele Shooter sie mit einem eigenen, schmaleren Sichtfeld. Nur das Aussehen der Waffe ändert sich, nicht, wohin die Schüsse gehen.

**Übelkeit** (Motion Sickness). Ein schmaler Blick auf einem Bildschirm nahe vor deinem Gesicht ist eine häufige Ursache für Übelkeit in Ego-Spielen. Das Spiel zeigt einen kleinen Ausschnitt der Welt, streckt ihn aber über einen großen Teil deines Blickfelds, also wirkt jede Drehung übertrieben. Den Blick zu weiten hilft oft. Das ist aber nicht bei allen gleich: Manchen wird gerade von der schnellen Bewegung an den Rändern eines sehr weiten Blicks schlecht.

## Leistungskosten

Gering bis mittel, je nach Spiel. Die Zahl der Pixel bleibt gleich, aber in einem weiteren Blick sind mehr Objekte, also müssen Prozessor und Grafikkarte mehr vorbereiten und zeichnen. In einem geschlossenen Flur merkst du das kaum. In einer offenen Welt oder einer großen Mehrspielerpartie kann der Schritt von 70° auf 110° einen spürbaren Teil der Bildrate kosten.

Das ist auch einer der Gründe, warum Konsolenspiele jahrelang einen schmalen Blick hatten: Mit weniger Objekten auf dem Bildschirm ließ sich die Bildrate leichter stabil halten. Der andere Grund ist der Abstand zum Fernseher.

## Wann du es nutzt

- **Am Monitor auf dem Schreibtisch:** Fang bei etwa 90 bis 100° horizontal an. Du sitzt nah, und der Bildschirm füllt einen großen Teil deines Blickfelds, ein weiterer Winkel fühlt sich also natürlich an.
- **Am Fernseher auf der anderen Seite des Zimmers:** 70 bis 80° reichen meist. Vom Sofa wirkt der Bildschirm klein, und bei weitem Winkel wären Gegner winzig.
- **In schnellen Mehrspieler-Shootern:** 100 bis 110° helfen, Gegner an den Seiten zu bemerken. Darüber sind ferne Gegner schwer zu sehen und zu treffen.
- **Wird dir schlecht**, weite zuerst den Blick, in Schritten von 5 bis 10°. Bewegungsunschärfe und Kamerawackeln auszuschalten hilft auch.
- **Willst du einen filmischen Look** in einem langsamen Spiel mit Geschichte, hält ein schmalerer Blick Figuren und Gesichter groß und ohne Verzerrung.
- **Gib dir Zeit.** Jede Änderung fühlt sich die erste halbe Stunde seltsam an. Wähle einen Wert und bleib eine Weile dabei, denn auch dein Zielen gewöhnt sich daran.
